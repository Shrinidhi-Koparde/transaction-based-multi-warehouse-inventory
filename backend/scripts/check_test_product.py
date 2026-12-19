import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from app.models import Product

with app.app_context():
    product = Product.query.filter_by(product_id=4).first()
    print("Product:", product.product_name)
    print("Unit:", product.unit)
    print("Active:", product.active)
