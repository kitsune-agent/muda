import anthropic

client = anthropic.Anthropic()

# WASTE: Using LLM to process CSV
def process_csv(csv_data):
    user_message = "parse this csv and convert csv to json format"
    response = client.messages.create(
        model="claude-3-opus-20240229",
        messages=[{"role": "user", "content": f"{user_message}: {csv_data}"}],
    )
    return response.content[0].text

# WASTE: Using LLM for simple classification
def classify_spam(email_text):
    system_message = "classify this as spam or not spam. Return only 'spam' or 'not spam'."
    response = client.messages.create(
        model="claude-3-opus-20240229",
        system=system_message,
        messages=[{"role": "user", "content": email_text}],
    )
    return response.content[0].text

# WASTE: Using LLM to summarize structured data
def summarize_sales(sales_data):
    user_message = "summarize this table of sales data: count how many total records"
    response = client.messages.create(
        model="claude-3-opus-20240229",
        messages=[{"role": "user", "content": f"{user_message}: {sales_data}"}],
    )
    return response.content[0].text

# WASTE: Using LLM to extract from HTML
def extract_html_data(html):
    prompt = "extract the price from this html page structure"
    response = client.messages.create(
        model="claude-3-opus-20240229",
        messages=[{"role": "user", "content": f"{prompt}: {html}"}],
    )
    return response.content[0].text
