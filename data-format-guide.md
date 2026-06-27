# Lovable থেকে ডাটা Copy-Paste গাইড

## 📋 Categories ডাটা Format

Lovable থেকে categories ডাটা copy করে নিচের format এ পেস্ট করুন:

### SQL Format:
```sql
INSERT INTO public.categories (id, name, name_bn, slug, description, icon, badge, is_active, sort_order, created_at, updated_at) VALUES
(gen_random_uuid(), 'Category Name', 'ক্যাটেগরি নাম', 'category-slug', 'Category description', '📱', null, true, 1, now(), now()),
(gen_random_uuid(), 'Another Category', 'আরেক ক্যাটেগরি', 'another-category', 'Another description', '👕', null, true, 2, now(), now())
;
```

### Fields ব্যাখ্যা:
- **name**: English category name
- **name_bn**: Bangla category name (optional)
- **slug**: URL-friendly name (lowercase, hyphens)
- **description**: Category description (optional)
- **icon**: Emoji or icon (optional)
- **badge**: Special badge text (optional)
- **is_active**: true/false
- **sort_order**: Display order number

---

## 📦 Products ডাটা Format

### SQL Format:
```sql
INSERT INTO public.products (
    id, name, name_bn, slug, description, price, original_price, 
    category, image_url, features, is_active, is_featured, 
    stock, download_url, demo_url, badge, tags, created_at, updated_at
) VALUES
(
    gen_random_uuid(), 
    'Product Name', 
    'প্রোডাক্ট নাম', 
    'product-slug', 
    'Product description', 
    99.99, 
    149.99, 
    'category-slug', 
    'https://example.com/image.jpg', 
    ARRAY['Feature 1', 'Feature 2'], 
    true, 
    false, 
    10, 
    null, 
    null, 
    null, 
    ARRAY['tag1', 'tag2'], 
    now(), 
    now()
)
;
```

### Fields ব্যাখ্যা:
- **name**: English product name
- **name_bn**: Bangla product name (optional)
- **slug**: URL-friendly name
- **description**: Product description
- **price**: Current price (numeric)
- **original_price**: Original price (optional)
- **category**: Category slug
- **image_url**: Product image URL
- **features**: Array of features `ARRAY['feature1', 'feature2']`
- **is_active**: true/false
- **is_featured**: true/false (for featured products)
- **stock**: Stock quantity (-1 for unlimited)
- **download_url**: Digital download URL (optional)
- **demo_url**: Demo URL (optional)
- **badge**: Special badge text (optional)
- **tags**: Array of tags `ARRAY['tag1', 'tag2']`

---

## 🚀 Quick Steps

### Step 1: Lovable থেকে ডাটা Copy
1. Lovable dashboard খুনুন
2. Categories section এ যান
3. সব categories data select করে copy করুন
4. Same way এ products data copy করুন

### Step 2: Format Convert
- Copy করা ডাটা উপরের SQL format এ convert করুন
- অথবা আমাকে ডাটা দিন, আমি format করে দিব

### Step 3: Supabase এ Run
1. Supabase dashboard খুনুন
2. SQL Editor খুনুন
3. `manual-data-insert.sql` ফাইলের content paste করুন
4. Run button এ ক্লিক করুন

---

## 💡 Tips

### Categories এর জন্য:
```sql
-- Simple category
(gen_random_uuid(), 'Electronics', 'ইলেকট্রনিক্স', 'electronics', 'Electronic items', '📱', null, true, 1, now(), now())

-- Category with badge
(gen_random_uuid(), 'Sale Items', 'সেল আইটেম', 'sale', 'Items on sale', '🏷️', '50% OFF', true, 2, now(), now())
```

### Products এর জন্য:
```sql
-- Simple product
(gen_random_uuid(), 'T-Shirt', 'টি-শার্ট', 't-shirt', 'Comfortable cotton t-shirt', 19.99, null, 'clothing', 'https://example.com/shirt.jpg', ARRAY['Cotton', 'Comfortable'], true, false, 100, null, null, null, ARRAY['shirt', 'casual'], now(), now())

-- Product with discount
(gen_random_uuid(), 'Laptop', 'ল্যাপটপ', 'laptop', 'High performance laptop', 899.99, 1299.99, 'electronics', 'https://example.com/laptop.jpg', ARRAY['16GB RAM', '512GB SSD'], true, true, 15, null, null, '30% OFF', ARRAY['laptop', 'computer'], now(), now())
```

---

## ❓ Need Help?

যদি format convert করতে সমস্যা হয়:
1. Lovable থেকে raw data copy করে পাঠান
2. আমি SQL format এ convert করে দিব
3. Screenshots ও পাঠাতে পারেন
