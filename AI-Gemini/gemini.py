from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
import requests
import json

app = Flask(__name__)
CORS(app)

# ================= CONFIG =================
API_KEY = "AIzaSyAIc5Ut4hd0WowA1vLss5Mu6kCxHrLF5TM"   # 🔒 GIỮ NGUYÊN
MODEL_NAME = "gemini-2.5-flash"

JAVA_BASE_URL = "http://localhost:8080/api/public/ai/context"

client = genai.Client(api_key=API_KEY)

# ================= JAVA CONTEXT =================
def get_products_context():
    try:
        res = requests.get(f"{JAVA_BASE_URL}/products", timeout=10)
        if res.status_code == 200:
            return res.json()   # ✅ JSON thật
        return []
    except Exception as e:
        print("Java products API error:", e)
        return []

def get_cart_context(email: str):
    try:
        res = requests.get(f"{JAVA_BASE_URL}/cart/{email}", timeout=5)
        if res.status_code == 200:
            return res.json()
        return {}
    except Exception as e:
        print("Java cart API error:", e)
        return {}

# ================= AI ENDPOINT =================
@app.route("/ask", methods=["POST"])
def ask_gemini():
    data = request.get_json()

    if not data or "message" not in data:
        return jsonify({
            "status": "error",
            "message": "Thiếu message"
        }), 400

    user_message = data["message"]
    email = data.get("email")   # optional

    products_context = get_products_context()
    cart_context = get_cart_context(email) if email else {}

    # 🔥 PROMPT CHUẨN – CẤM AI BỊA productId
    prompt = f"""
Bạn là trợ lý bán hàng thông minh.

Danh sách sản phẩm (JSON):
{json.dumps(products_context, ensure_ascii=False)}

Giỏ hàng người dùng (JSON):
{json.dumps(cart_context, ensure_ascii=False)}

QUY TẮC BẮT BUỘC:
- CHỈ trả về JSON hợp lệ
- KHÔNG markdown
- KHÔNG giải thích
- KHÔNG text ngoài JSON
- KHÔNG tự tạo productId
- productId PHẢI lấy từ danh sách sản phẩm

FORMAT JSON:
{{
  "answer": "string",
  "products": [
    {{
      "productId": number,
      "name": "string",
      "price": number,
      "image": "string",
      "category": "string"
    }}
  ]
}}

Nếu không có sản phẩm → products = []

Câu hỏi khách hàng: {user_message}
"""

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        raw_text = response.text.strip()

        # 👉 Parse JSON an toàn
        try:
            ai_json = json.loads(raw_text)
        except Exception:
            return jsonify({
                "status": "error",
                "message": "AI không trả về JSON hợp lệ",
                "raw": raw_text
            }), 500

        return jsonify({
            "status": "success",
            "data": ai_json
        })

    except Exception as e:
        print("Gemini error:", e)
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

# ================= RUN =================
if __name__ == "__main__":
    print("🚀 AI Server running at http://0.0.0.0:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)
