from datetime import datetime, timedelta
from decimal import Decimal
from secrets import token_urlsafe

from .extensions import db
from .models import (
    Admin,
    BarTable,
    Booking,
    Category,
    ChatbotLog,
    Coupon,
    Drink,
    Favorite,
    Inventory,
    LoyaltyPoint,
    Notification,
    Order,
    OrderItem,
    Payment,
    Review,
    User,
    ingredients_to_text,
)


CATEGORY_DATA = [
    ("Whiskey", "whiskey", "Oak, smoke, rye, bourbon, and barrel-aged signatures."),
    ("Vodka", "vodka", "Clean spirits, crisp martinis, mules, and infused pours."),
    ("Beer", "beer", "Craft drafts, dark lagers, wheat beers, and lounge-ready bottles."),
    ("Wine", "wine", "Velvet reds, bright whites, sparkling pours, and sangria rituals."),
    ("Rum", "rum", "Island spice, molasses depth, tiki textures, and premium reserves."),
    ("Tequila", "tequila", "Agave-forward classics, citrus lifts, and highland expressions."),
    ("Gin", "gin", "Botanical highballs, tonics, martinis, and aromatic spritzes."),
    ("Cocktails", "cocktails", "Signature mixed drinks built for late-night discovery."),
    ("Mocktails", "mocktails", "Zero-proof drinks with layered flavor and polished presentation."),
    ("Premium Specials", "premium-specials", "Rare bottles, house rituals, and top-shelf builds."),
]


DRINK_DATA = [
    {
        "name": "Smoked Maple Old Fashioned",
        "category": "Whiskey",
        "alcohol_percentage": 38,
        "ingredients": ["Bourbon", "Maple Demerara", "Aromatic Bitters", "Orange Oil", "Cherry Smoke"],
        "description": "A polished old fashioned with maple warmth, citrus snap, and a dramatic smoked finish.",
        "price": 18.00,
        "rating": 4.9,
        "image_url": "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Rocks glass over a clear cube",
        "calories": 185,
        "origin_history": "Inspired by early 19th-century whiskey cocktails, this house version leans into barrel smoke and maple sweetness.",
        "featured": True,
        "trending": True,
        "stock_quantity": 64,
    },
    {
        "name": "Velvet Espresso Martini",
        "category": "Vodka",
        "alcohol_percentage": 22,
        "ingredients": ["Vodka", "Cold Brew", "Coffee Liqueur", "Vanilla", "Sea Salt Foam"],
        "description": "Silky, caffeinated, and balanced with a salted foam that keeps the finish sharp.",
        "price": 17.00,
        "rating": 4.8,
        "image_url": "https://images.unsplash.com/photo-1575023782549-62ca0d244b39?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Chilled coupe with coffee bean garnish",
        "calories": 210,
        "origin_history": "A Midnight Barrel take on the 1980s London classic created for late-night energy.",
        "featured": True,
        "trending": True,
        "stock_quantity": 58,
    },
    {
        "name": "Black Lager Reserve",
        "category": "Beer",
        "alcohol_percentage": 5.4,
        "ingredients": ["Dark Malt", "Lager Yeast", "Noble Hops", "Filtered Water"],
        "description": "A crisp dark lager with roasted malt, clean bitterness, and a satin-black pour.",
        "price": 9.50,
        "rating": 4.5,
        "image_url": "https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Frosted pilsner glass",
        "calories": 160,
        "origin_history": "Built from Central European lager traditions with a modern craft malt profile.",
        "featured": False,
        "trending": True,
        "stock_quantity": 120,
    },
    {
        "name": "Bordeaux Velvet Pour",
        "category": "Wine",
        "alcohol_percentage": 13.8,
        "ingredients": ["Cabernet Sauvignon", "Merlot", "Cabernet Franc"],
        "description": "A generous red blend with black cherry, graphite, and a softly structured finish.",
        "price": 16.00,
        "rating": 4.7,
        "image_url": "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Large bowl stemware",
        "calories": 125,
        "origin_history": "Modeled after left-bank Bordeaux blends, poured with a lounge-friendly richness.",
        "featured": False,
        "trending": False,
        "stock_quantity": 72,
    },
    {
        "name": "Spiced Caribbean Highball",
        "category": "Rum",
        "alcohol_percentage": 18,
        "ingredients": ["Aged Rum", "Ginger Beer", "Lime", "Allspice Dram", "Mint"],
        "description": "A tall, vivid highball with rum spice, bright citrus, and a cooling mint lift.",
        "price": 15.50,
        "rating": 4.6,
        "image_url": "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Highball glass over cracked ice",
        "calories": 195,
        "origin_history": "A nod to Caribbean rum culture and the spice-forward highballs popularized in tropical bars.",
        "featured": False,
        "trending": True,
        "stock_quantity": 83,
    },
    {
        "name": "Silver Agave Paloma",
        "category": "Tequila",
        "alcohol_percentage": 17,
        "ingredients": ["Blanco Tequila", "Grapefruit", "Lime", "Pink Salt", "Soda"],
        "description": "Fresh grapefruit, mineral salt, and bright tequila in a clean sparkling profile.",
        "price": 15.00,
        "rating": 4.7,
        "image_url": "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Salt-rimmed Collins glass",
        "calories": 170,
        "origin_history": "The Paloma is a Mexican staple; this version keeps it dry, crisp, and aromatic.",
        "featured": True,
        "trending": False,
        "stock_quantity": 69,
    },
    {
        "name": "Botanical Midnight G&T",
        "category": "Gin",
        "alcohol_percentage": 16,
        "ingredients": ["London Dry Gin", "Mediterranean Tonic", "Juniper", "Rosemary", "Lemon Peel"],
        "description": "A fragrant gin and tonic with herbaceous lift and a clean quinine finish.",
        "price": 14.00,
        "rating": 4.5,
        "image_url": "https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Balloon glass with large ice",
        "calories": 145,
        "origin_history": "Rooted in British colonial tonic traditions, refined here with modern Mediterranean aromatics.",
        "featured": False,
        "trending": False,
        "stock_quantity": 88,
    },
    {
        "name": "Barrel-Aged Negroni",
        "category": "Cocktails",
        "alcohol_percentage": 24,
        "ingredients": ["Gin", "Sweet Vermouth", "Bitter Aperitivo", "Oak Barrel Rest"],
        "description": "A rounded Negroni with softened bitterness, orange depth, and polished oak notes.",
        "price": 19.00,
        "rating": 4.9,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Rocks glass with orange coin",
        "calories": 190,
        "origin_history": "The Negroni emerged in Florence in the early 20th century; barrel aging gives this version lounge texture.",
        "featured": True,
        "trending": True,
        "stock_quantity": 46,
    },
    {
        "name": "Lychee Nocturne Spritz",
        "category": "Mocktails",
        "alcohol_percentage": 0,
        "ingredients": ["Lychee", "White Tea", "Lime", "Elderflower", "Sparkling Water"],
        "description": "A zero-proof spritz with floral fruit, tea tannin, and a clean sparkling close.",
        "price": 11.00,
        "rating": 4.6,
        "image_url": "https://images.unsplash.com/photo-1546171753-97d7676e4602?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Stemless spritz glass",
        "calories": 95,
        "origin_history": "Created for guests who want a crafted, adult-feeling drink without alcohol.",
        "featured": True,
        "trending": False,
        "stock_quantity": 91,
    },
    {
        "name": "Gold Label Caviar Martini",
        "category": "Premium Specials",
        "alcohol_percentage": 28,
        "ingredients": ["Ultra-Premium Vodka", "Dry Vermouth", "Lemon Oil", "Caviar Pearl Garnish"],
        "description": "A top-shelf martini ritual with icy texture, citrus precision, and a savory finish.",
        "price": 34.00,
        "rating": 5.0,
        "image_url": "https://images.unsplash.com/photo-1605270012917-bf157c5a9541?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Frozen martini glass with sidecar",
        "calories": 230,
        "origin_history": "A luxury riff on the classic martini, designed as Midnight Barrel's statement order.",
        "featured": True,
        "trending": True,
        "stock_quantity": 24,
    },
    {
        "name": "Midnight Mule",
        "category": "Vodka",
        "alcohol_percentage": 14,
        "ingredients": ["Vodka", "Ginger Beer", "Charred Lime", "Black Pepper Tincture"],
        "description": "A colder, darker mule with ginger heat, charred citrus, and a peppery snap.",
        "price": 14.50,
        "rating": 4.4,
        "image_url": "https://images.unsplash.com/photo-1587223962930-cb7f31384c19?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Copper mug with crushed ice",
        "calories": 180,
        "origin_history": "The Moscow Mule became famous in the 1940s; this version sharpens it for a late-night bar.",
        "featured": False,
        "trending": False,
        "stock_quantity": 75,
    },
    {
        "name": "Crimson Sangria Royale",
        "category": "Wine",
        "alcohol_percentage": 11,
        "ingredients": ["Red Wine", "Citrus", "Brandy", "Spiced Berry Reduction", "Sparkling Float"],
        "description": "A wine cocktail with berry depth, citrus brightness, and a celebratory sparkling lift.",
        "price": 13.50,
        "rating": 4.3,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1400&q=85",
        "serving_style": "Wine glass over clear ice",
        "calories": 175,
        "origin_history": "Sangria traces back to Spanish wine punches; this royale style adds a premium sparkling finish.",
        "featured": False,
        "trending": False,
        "stock_quantity": 68,
    },
]


def seed_database():
    db.create_all()

    categories = {}
    for name, slug, description in CATEGORY_DATA:
        category = Category.query.filter_by(slug=slug).first()
        if not category:
            category = Category(name=name, slug=slug, description=description)
            db.session.add(category)
        else:
            category.name = name
            category.description = description
        categories[name] = category
    db.session.flush()

    admin = Admin.query.filter_by(email="admin@midnightbarrel.com").first()
    if not admin:
        admin = Admin(name="Midnight Admin", email="admin@midnightbarrel.com")
        admin.set_password("Admin@12345")
        db.session.add(admin)

    user = User.query.filter_by(email="guest@midnightbarrel.com").first()
    if not user:
        user = User(
            name="Avery Stone",
            email="guest@midnightbarrel.com",
            phone="+1 555 0147",
            preferred_categories=["Whiskey", "Cocktails", "Premium Specials"],
            alcohol_preference="spirit-forward",
            email_verified=True,
        )
        user.set_password("Guest@12345")
        db.session.add(user)
    else:
        user.alcohol_preference = user.alcohol_preference or "spirit-forward"
        user.email_verified = True
    db.session.flush()

    table_specs = [
        ("T1", "Main Lounge", 2),
        ("T2", "Main Lounge", 4),
        ("V1", "VIP Alcove", 4),
        ("B1", "Bar Rail", 2),
    ]
    tables = {}
    for table_number, zone, seats in table_specs:
        table = BarTable.query.filter_by(table_number=table_number).first()
        if not table:
            table = BarTable(table_number=table_number, zone=zone, seats=seats, qr_token=token_urlsafe(12))
            db.session.add(table)
        else:
            table.zone = zone
            table.seats = seats
            table.qr_token = table.qr_token or token_urlsafe(12)
        tables[table_number] = table
    db.session.flush()

    drinks = {}
    for item in DRINK_DATA:
        drink = Drink.query.filter_by(name=item["name"]).first()
        if not drink:
            drink = Drink(name=item["name"])
            db.session.add(drink)
        drink.category_id = categories[item["category"]].id
        drink.alcohol_percentage = item["alcohol_percentage"]
        drink.ingredients = ingredients_to_text(item["ingredients"])
        drink.description = item["description"]
        drink.price = item["price"]
        drink.rating = item["rating"]
        drink.is_available = True
        drink.image_url = item["image_url"]
        drink.serving_style = item["serving_style"]
        drink.calories = item["calories"]
        drink.origin_history = item["origin_history"]
        drink.featured = item["featured"]
        drink.trending = item["trending"]
        db.session.flush()

        inventory = Inventory.query.filter_by(drink_id=drink.id).first()
        if not inventory:
            inventory = Inventory(drink_id=drink.id, quantity=item["stock_quantity"], reorder_level=12)
            db.session.add(inventory)
        else:
            inventory.quantity = max(inventory.quantity, item["stock_quantity"])
        drinks[item["name"]] = drink

    db.session.flush()

    favorite_names = ["Smoked Maple Old Fashioned", "Barrel-Aged Negroni", "Gold Label Caviar Martini"]
    for drink_name in favorite_names:
        drink = drinks[drink_name]
        if not Favorite.query.filter_by(user_id=user.id, drink_id=drink.id).first():
            db.session.add(Favorite(user_id=user.id, drink_id=drink.id))

    review_rows = [
        ("Smoked Maple Old Fashioned", 5, "Smoke, citrus, and maple land in exactly the right order."),
        ("Barrel-Aged Negroni", 5, "Smooth but still bitter enough to feel like a real Negroni."),
        ("Lychee Nocturne Spritz", 4, "Zero-proof but still feels special and grown-up."),
    ]
    for drink_name, rating, comment in review_rows:
        drink = drinks[drink_name]
        if not Review.query.filter_by(user_id=user.id, drink_id=drink.id, comment=comment).first():
            db.session.add(Review(user_id=user.id, drink_id=drink.id, rating=rating, comment=comment))

    if Order.query.filter_by(user_id=user.id).count() == 0:
        sample_orders = [
            ("completed", "paid", "T1", [("Smoked Maple Old Fashioned", 2), ("Lychee Nocturne Spritz", 1)]),
            ("served", "paid", "V1", [("Barrel-Aged Negroni", 1), ("Silver Agave Paloma", 1)]),
            ("preparing", "pending", "B1", [("Gold Label Caviar Martini", 1)]),
        ]
        created_orders = []
        for status, payment_status, table_number, rows in sample_orders:
            subtotal = sum(Decimal(str(drinks[name].price)) * qty for name, qty in rows)
            tax = (subtotal * Decimal("0.08")).quantize(Decimal("0.01"))
            service_fee = (subtotal * Decimal("0.05")).quantize(Decimal("0.01"))
            order = Order(
                user_id=user.id,
                table_id=tables[table_number].id,
                status=status,
                payment_status=payment_status,
                subtotal=subtotal,
                tax=tax,
                service_fee=service_fee,
                total=subtotal + tax + service_fee,
            )
            db.session.add(order)
            db.session.flush()
            created_orders.append(order)
            for drink_name, quantity in rows:
                drink = drinks[drink_name]
                line_total = Decimal(str(drink.price)) * quantity
                db.session.add(
                    OrderItem(
                        order_id=order.id,
                        drink_id=drink.id,
                        quantity=quantity,
                        unit_price=drink.price,
                        line_total=line_total,
                    )
                )
        db.session.flush()
        for order in created_orders:
            db.session.add(
                LoyaltyPoint(
                    user_id=user.id,
                    points=int(order.total),
                    reason=f"Order #{order.id} reward",
                    reference_type="order",
                    reference_id=order.id,
                )
            )
            if order.payment_status == "paid":
                db.session.add(
                    Payment(
                        user_id=user.id,
                        order_id=order.id,
                        amount=order.total,
                        currency="INR",
                        provider="razorpay",
                        provider_order_id=f"order_demo_{token_urlsafe(8)}",
                        provider_payment_id=f"pay_demo_{token_urlsafe(8)}",
                        receipt_number=f"MB-{order.id:04d}",
                        method="razorpay",
                        status="paid",
                        invoice_url=f"/api/payments/{order.id}/invoice",
                    )
                )

    if Booking.query.count() == 0:
        db.session.add_all(
            [
                Booking(
                    user_id=user.id,
                    name=user.name,
                    email=user.email,
                    phone=user.phone,
                    booking_date=(datetime.utcnow() + timedelta(days=2)).date(),
                    booking_time=datetime.strptime("21:00", "%H:%M").time(),
                    guests=4,
                    table_type="VIP Booth",
                    special_requests="Celebration pour service",
                    status="approved",
                ),
                Booking(
                    user_id=user.id,
                    name=user.name,
                    email=user.email,
                    phone=user.phone,
                    booking_date=(datetime.utcnow() + timedelta(days=5)).date(),
                    booking_time=datetime.strptime("20:30", "%H:%M").time(),
                    guests=2,
                    table_type="Window Lounge",
                    special_requests="Quiet corner requested",
                    status="pending",
                ),
            ]
        )

    if Coupon.query.count() == 0:
        db.session.add_all(
            [
                Coupon(
                    code="VELVET10",
                    description="10% off late-night orders",
                    discount_type="percent",
                    discount_value=10,
                    min_order_amount=50,
                    max_redemptions=200,
                ),
                Coupon(
                    code="VIP750",
                    description="Flat 750 INR off premium table service",
                    discount_type="flat",
                    discount_value=750,
                    min_order_amount=5000,
                    max_redemptions=40,
                ),
            ]
        )

    if Notification.query.count() == 0:
        db.session.add_all(
            [
                Notification(user_id=user.id, title="Welcome to Midnight Barrel", message="Your profile is active and ready for bookings.", type="account"),
                Notification(user_id=user.id, title="Tonight's feature", message="Barrel-Aged Negroni is trending in the lounge.", type="marketing"),
                Notification(title="House notice", message="Live jazz starts at 9 PM in the main lounge.", type="broadcast"),
            ]
        )

    if ChatbotLog.query.count() == 0:
        db.session.add(
            ChatbotLog(
                user_id=user.id,
                mood="celebration",
                message="I want something premium and smooth.",
                response="For a celebration mood, I would pour Gold Label Caviar Martini, Barrel-Aged Negroni, and Bordeaux Velvet Pour.",
            )
        )

    db.session.commit()


if __name__ == "__main__":
    from . import create_app

    app = create_app()
    with app.app_context():
        seed_database()
    print("Seed data installed.")
