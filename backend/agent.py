import pandas as pd
from sqlalchemy import create_engine, text
from openai import OpenAI

# 1. SETUP THE CONNECTIONS
# Connect to the "Brain" (LM Studio)
ai_client = OpenAI(base_url="http://localhost:1234/v1", api_key="lm-studio")

# Connect to the "Vault" (Docker Database)
db_url = "postgresql://admin:password@localhost:5432/agent_db"
db_engine = create_engine(db_url)

def ask_agent(user_question):
    print(f"👤 User: {user_question}")
    
    # 2. ASK THE BRAIN FOR SQL
    # We give it the schema so it knows your table names!
    system_prompt = """
    You are a Postgres expert. 
    You have a table named 'sales' with columns: id, region, amount, salesperson.
    Return ONLY the raw SQL query. Do not wrap it in markdown or backticks.
    """
    
    response = ai_client.chat.completions.create(
        model="local-model",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_question}
        ],
        temperature=0.1 # Low temperature for precise code
    )
    
    sql_query = response.choices[0].message.content.strip()
    
    # Clean up any accidental markdown (```sql ... ```)
    sql_query = sql_query.replace("```sql", "").replace("```", "").strip()
    
    print(f"🤖 AI Generated SQL: {sql_query}")

    # 3. RUN THE SQL IN THE VAULT
    try:
        with db_engine.connect() as connection:
            result = pd.read_sql(text(sql_query), connection)
            print("\n📊 DATA RESULTS:")
            print(result)
            return result
    except Exception as e:
        print(f"❌ Error running SQL: {e}")

# --- TEST IT ---
if __name__ == "__main__":
    ask_agent("Who is the top selling salesperson?")
    print("-" * 50)
    ask_agent("What is the total sales amount for the North region?")