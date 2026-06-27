
## Plan: Admin Menu Manager + Page Editor System

### 1. Database Tables
- **`pages`** table — custom pages (title_bn, title_en, slug, content HTML, is_published, meta fields)
- **`menu_items`** table — menu structure (label_bn, label_en, url/page_id, parent_id for submenus, sort_order, is_visible)

### 2. Admin Panel — নতুন Sections
- **📄 পেজ ম্যানেজার** — Create/Edit/Delete pages with rich text editor, SEO fields
- **📋 মেনু ম্যানেজার** — Drag-style menu builder:
  - Add menu items (link to pages, external URLs, or existing routes)
  - Set parent for submenu nesting
  - Reorder with sort_order
  - Toggle visibility

### 3. Frontend Changes
- Navbar will read menu from database instead of hardcoded links
- New dynamic route `/page/:slug` for custom pages
- Page renders HTML content from database

### 4. Features
- Rich text editor (basic toolbar: bold, italic, headings, links, images, lists)
- Page preview before publish
- Menu items: label (BN/EN), URL or page link, parent menu, sort order
- Submenu support (1 level deep)
