from openai import OpenAI

# Point to your local LM Studio server
client = OpenAI(
    base_url="http://localhost:1234/v1", 
    api_key="lm-studio"  # This can be anything, LM Studio ignores it
)

print("🧠 Thinking...")

completion = client.chat.completions.create(
  model="local-model", # This tells LM Studio to use whatever is loaded
  messages=[
    {"role": "system", "content": "You are a helpful SQL assistant."},
    {"role": "user", "content": "I have a table named 'sales' with columns: region, amount. Write a SQL query to get the total amount for the 'North' region."}
  ],
  temperature=0.7,
)

print("🤖 Answer:")
print(completion.choices[0].message.content)