import os
import uuid
from datetime import datetime, timezone

import streamlit as st
from bson import ObjectId

st.set_page_config(page_title="QuickBite", page_icon="🍔", layout="wide")

SEED_PRODUCTS = [
    {"name": "Classic Margherita", "description": "Mozzarella, basil and our slow-cooked tomato sauce.", "category": "Pizza", "price": 249, "image": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900", "popular": True, "available": True},
    {"name": "Farmhouse Pizza", "description": "Onion, capsicum, mushrooms and golden cheese.", "category": "Pizza", "price": 329, "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900", "popular": True, "available": True},
    {"name": "Crispy Chicken Burger", "description": "Crunchy chicken, lettuce and house burger sauce.", "category": "Burgers", "price": 199, "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900", "popular": True, "available": True},
    {"name": "Veggie Supreme Burger", "description": "Grilled veggie patty with fresh, crisp toppings.", "category": "Burgers", "price": 169, "image": "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=900", "popular": False, "available": True},
    {"name": "Paneer Tikka Bowl", "description": "Smoky paneer, fragrant rice and mint yogurt.", "category": "Bowls", "price": 229, "image": "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900", "popular": False, "available": True},
    {"name": "Chicken Rice Bowl", "description": "Seasoned chicken, rice and crunchy vegetables.", "category": "Bowls", "price": 259, "image": "https://images.unsplash.com/photo-1547592180-85f173990554?w=900", "popular": False, "available": True},
    {"name": "Chocolate Brownie", "description": "Warm chocolate brownie with a fudgy centre.", "category": "Desserts", "price": 119, "image": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900", "popular": False, "available": True},
    {"name": "Strawberry Cheesecake", "description": "Creamy cheesecake topped with strawberry.", "category": "Desserts", "price": 149, "image": "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=900", "popular": False, "available": True},
    {"name": "Iced Lemon Tea", "description": "Freshly brewed tea with lemon and ice.", "category": "Drinks", "price": 79, "image": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=900", "popular": False, "available": True},
]

CATEGORIES = ["All", "Pizza", "Burgers", "Bowls", "Desserts", "Drinks"]
FREE_DELIVERY_THRESHOLD = 499
DELIVERY_FEE = 30


def get_db():
    import pymongo

    if "mongo_uri" in st.secrets:
        uri = st.secrets["mongo_uri"]
    else:
        uri = os.environ.get("MONGO_URI")
    if not uri:
        return None
    client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=5000)
    client.admin.command("ping")
    try:
        return client.get_default_database()
    except Exception:
        return client["quickbite"]


def money(value):
    return f"₹{value:.0f}"


def load_products(db):
    if db is None:
        return [dict(p, _id=f"local-{i}") for i, p in enumerate(SEED_PRODUCTS)]
    products_col = db["products"]
    if products_col.count_documents({}) == 0:
        products_col.insert_many(SEED_PRODUCTS)
    return list(products_col.find({"available": {"$ne": False}}))


def cart_items(cart, products_by_id):
    items = []
    for pid, qty in cart.items():
        product = products_by_id.get(pid)
        if product and qty > 0:
            items.append({**product, "quantity": qty})
    return items


def main():
    try:
        db = get_db()
    except Exception:
        db = None
    demo_mode = db is None
    if demo_mode:
        st.caption("Demo mode — no database connected, orders won't be saved.")

    products = load_products(db)
    products_by_id = {str(p["_id"]): p for p in products}

    if "cart" not in st.session_state:
        st.session_state.cart = {}
    if "order_done" not in st.session_state:
        st.session_state.order_done = None

    st.title("QuickBite 🍔")
    st.caption("Good food. Good mood. — freshly made, quickly delivered.")

    query = st.text_input("Search dishes", placeholder="Search dishes...", label_visibility="collapsed")
    category = st.pills("Category", CATEGORIES, default="All", label_visibility="collapsed")

    filtered = [
        p for p in products
        if (category == "All" or p.get("category") == category)
        and query.lower() in f"{p.get('name', '')} {p.get('description', '')}".lower()
    ]

    if not filtered:
        st.info("No dishes found. Try another search.")
    else:
        cols = st.columns(3)
        for idx, product in enumerate(filtered):
            with cols[idx % 3]:
                if product.get("image"):
                    st.image(product["image"], use_container_width=True)
                title = product["name"] + ("  ⭐" if product.get("popular") else "")
                st.subheader(title)
                st.caption(f"{product.get('category', '')} · ★ 4.8")
                st.write(product.get("description", ""))
                st.markdown(f"**{money(product['price'])}**")
                if st.button("Add to cart", key=f"add_{product['_id']}", use_container_width=True):
                    pid = str(product["_id"])
                    st.session_state.cart[pid] = st.session_state.cart.get(pid, 0) + 1
                    st.rerun()

    st.divider()

    with st.sidebar:
        st.header("Your cart")
        cart = cart_items(st.session_state.cart, products_by_id)
        count = sum(i["quantity"] for i in cart)
        st.write(f"{count} item(s)" if count else "Your cart is empty.")

        if cart:
            subtotal = sum(i["price"] * i["quantity"] for i in cart)
            delivery_fee = 0 if subtotal >= FREE_DELIVERY_THRESHOLD else DELIVERY_FEE
            total = subtotal + delivery_fee

            for item in cart:
                col1, col2 = st.columns([3, 1])
                with col1:
                    st.write(f"**{item['name']}** — {money(item['price'])}")
                    st.caption(f"Qty: {item['quantity']}")
                with col2:
                    if st.button("−", key=f"dec_{item['_id']}"):
                        st.session_state.cart[str(item["_id"])] -= 1
                        if st.session_state.cart[str(item["_id"])] <= 0:
                            del st.session_state.cart[str(item["_id"])]
                        st.rerun()
                    if st.button("+", key=f"inc_{item['_id']}"):
                        st.session_state.cart[str(item["_id"])] += 1
                        st.rerun()

            st.divider()
            st.write(f"Subtotal: **{money(subtotal)}**")
            st.write(f"Delivery: **{'FREE' if delivery_fee == 0 else money(delivery_fee)}**")
            st.write(f"### Total: {money(total)}")
            if subtotal < FREE_DELIVERY_THRESHOLD:
                st.caption(f"Add {money(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery.")

            with st.form("checkout"):
                name = st.text_input("Full name", placeholder="Your name")
                phone = st.text_input("Phone number", placeholder="10-digit mobile number")
                address = st.text_area("Delivery address", placeholder="House / flat, street, area, city")
                st.caption("💵 Cash on delivery — pay when your order arrives.")
                submitted = st.form_submit_button("Place my order", use_container_width=True)

            if submitted:
                if not (name.strip() and phone.strip() and address.strip()):
                    st.error("Please fill in all delivery details.")
                else:
                    now = datetime.now(timezone.utc)
                    order = {
                        "customer": {"name": name.strip(), "phone": phone.strip(), "address": address.strip()},
                        "items": [
                            {
                                "product": ObjectId(item["_id"]) if not demo_mode else item["_id"],
                                "name": item["name"],
                                "price": item["price"],
                                "quantity": item["quantity"],
                            }
                            for item in cart
                        ],
                        "subtotal": subtotal,
                        "deliveryFee": delivery_fee,
                        "total": total,
                        "paymentMethod": "cash_on_delivery",
                        "status": "Placed",
                        "createdAt": now,
                        "updatedAt": now,
                    }
                    if demo_mode:
                        order_id = uuid.uuid4().hex[:24]
                    else:
                        order_id = db["orders"].insert_one(order).inserted_id
                    st.session_state.order_done = {**order, "_id": order_id}
                    st.session_state.cart = {}
                    st.rerun()
        else:
            st.info("Add something delicious from the menu!")

    if st.session_state.order_done:
        order = st.session_state.order_done
        st.success("🎉 Order confirmed!")
        st.write(f"Thanks, **{order['customer']['name']}**. Your order has been placed.")
        st.code(f"Order ID: {order['_id']}")
        st.write(f"**Total paid on delivery: {money(order['total'])}**")
        if st.button("Back to menu"):
            st.session_state.order_done = None
            st.rerun()


main()
