from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, text
from openai import OpenAI
import pandas as pd

# 1. SETUP
app = FastAPI(title="Secure Med-Link AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# DATABASE CONNECTION
# Ensure this matches your docker-compose credentials
DB_URL = "postgresql://admin:password@localhost:5432/agent_db"
db_engine = create_engine(DB_URL)

# AI CONNECTION (LM Studio)
# Make sure LM Studio is running on Port 1234
ai_client = OpenAI(base_url="http://127.0.0.1:1234/v1", api_key="lm-studio")

class ChatRequest(BaseModel):
    question: str
    role: str = "hospital_admin"  # Default role

# --- HELPER FUNCTIONS ---

def query_database(question, role):
    """ The Medical SQL Specialist """
    
    # 1. MAP FRONTEND ROLES TO DB ROLES
    # Keys = What React sends. Values = Actual Postgres Roles.
    role_map = {
        "hospital_admin": "hospital_admin",
        "dr_house": "dr_house",
        "dr_strange": "dr_strange"
    }
    
    db_role = role_map.get(role, "dr_house") # Security Fallback

    # 2. SYSTEM PROMPT (The "View" Definition)
    # CRITICAL: We DO NOT tell the AI about 'private_phone' or 'home_address'.
    # We only tell it about the Safe View 'patients'.
    system_prompt = """
    You are a Postgres SQL Expert. 
    You have access to a view named 'patients' with columns: 
    - id, patient_name, age, diagnosis, ward, bill_amount, assigned_doctor, is_vip (BOOLEAN).
    
    Rules:
    1. Return ONLY raw SQL. 
    2. Start with SELECT. 
    3. Do NOT use markdown.
    4. CRITICAL: For boolean columns like 'is_vip', use TRUE or FALSE. Do NOT use 0 or 1.
       (Correct: WHERE is_vip = TRUE)
       (Wrong: WHERE is_vip = 1)
    """
    
    # 3. ASK AI FOR SQL
    try:
        response = ai_client.chat.completions.create(
            model="local-model",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question}
            ],
            temperature=0.1
        )
        sql = response.choices[0].message.content.strip().replace("```sql", "").replace("```", "")
        print(f"📝 AI Generated: {sql}")

        # 4. RUN SQL (With Role Switching)
        with db_engine.connect() as conn:
            # A. Switch Identity
            conn.execute(text(f"SET ROLE {db_role}"))
            
            # B. Run Query (The Database enforces security here!)
            # Note: If the AI tries 'SELECT private_phone...', the DB will throw an error here.
            result = pd.read_sql(text(sql), conn)
            
            # C. Reset
            conn.execute(text("RESET ROLE"))
        
        # 5. DATA INSIGHT (New Step)
        # We act like a Data Analyst and summarize the findings
        data_str = result.head(30).to_markdown(index=False) # Limit to 20 rows for prompt context
        
        insight_prompt = f"""
        You are a Data Analyst. 
        The user asked: "{question}"
        
        Here is the data returned from the database:
        {data_str}
        
        Summarize the findings in 2-3 sentences. 
        Focus on trends, specific values, or answering the specific question. 
        Do not mention "SQL" or "Query". Just describe the data.
        """
        
        insight_response = ai_client.chat.completions.create(
            model="local-model",
            messages=[
                {"role": "system", "content": "You are a helpful data analyst."},
                {"role": "user", "content": insight_prompt}
            ],
            temperature=0.3
        )
        
        ai_answer = insight_response.choices[0].message.content
            
        return {
            "type": "sql",
            "answer": ai_answer, # Dynamic AI Answer
            "sql": f"-- User: {db_role}\n{sql}",
            "data": result.to_dict(orient="records")
        }

    except Exception as e:
        print(f"❌ Error: {e}")
        # We return the actual DB error so you can see 'Column does not exist' in the UI
        return {"type": "error", "answer": f"Database Rejected Query: {str(e)}", "data": []}

def query_knowledge_base(question):
    """ The Hospital Policy Specialist (Text) """
    try:
        with open("backend/policies.txt", "r") as f:
            knowledge = f.read()
            
        system_prompt = f"""
        You are a Hospital Admin Assistant. Answer the question using the context below.
        
        CONTEXT:
        {knowledge}
        """
        
        response = ai_client.chat.completions.create(
            model="local-model",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question}
            ],
            temperature=0.7
        )
        
        return {
            "type": "text",
            "answer": response.choices[0].message.content,
            "data": []
        }
    except Exception as e:
         return {"type": "error", "answer": f"Policy Error: {str(e)}", "data": []}

# --- MAIN ROUTER ---

@app.post("/chat")
def chat_endpoint(request: ChatRequest):
    print(f"🤔 Routing: {request.question} (Role: {request.role})")
    
    # STEP 1: ROUTER INTELLIGENCE
    # Decide if we need SQL (Patients/Data) or Text (Policies/Hours)
    router_prompt = """
    Classify the user question:
    1. 'DATABASE' if it asks about patients, diagnosis, bills, doctors, or wards.
    2. 'KNOWLEDGE' if it asks about visiting hours, policies, codes (Blue/Red), or contact rules.
    
    Return ONLY 'DATABASE' or 'KNOWLEDGE'.
    """
    
    try:
        classification = ai_client.chat.completions.create(
            model="local-model",
            messages=[
                {"role": "system", "content": router_prompt},
                {"role": "user", "content": request.question}
            ],
            temperature=0.0
        ).choices[0].message.content.strip().upper()
        
        print(f"👉 Selected Path: {classification}")

        if "DATABASE" in classification:
            return query_database(request.question, request.role)
        else:
            return query_knowledge_base(request.question)
            
    except Exception as e:
        return {"type": "error", "answer": f"Router Error: {str(e)}", "data": []}

@app.get("/")
def read_root():
    return {"status": "Secure Med-Link Active"}