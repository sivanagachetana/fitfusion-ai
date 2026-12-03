import { productAssets } from './productAssets.js'

const productDetails = [
  ['ff-001', 'Sage Relaxed Shirt', 'Shirts', 'Unisex', 'FitFusion', 1499, ['Sage', 'White', 'Sand'], ['XS', 'S', 'M', 'L', 'XL'], ['Casual', 'College', 'Office'], 'shirt', '#99a88e'],
  ['ff-002', 'Midnight Evening Dress', 'Dresses', 'Women', 'Noir', 3299, ['Midnight', 'Black', 'Wine'], ['S', 'M', 'L', 'XL'], ['Party', 'Wedding', 'Office'], 'dress', '#26263a'],
  ['ff-003', 'Ivory Weekend Tee', 'T-shirts', 'Unisex', 'Form', 899, ['Ivory', 'Black', 'Rose'], ['XS', 'S', 'M', 'L', 'XL', 'XXL'], ['Casual', 'College', 'Festival'], 'tshirt', '#ebe7dc'],
  ['ff-004', 'Terracotta Linen Jacket', 'Jackets', 'Women', 'Aster', 2799, ['Terracotta', 'Sand', 'Olive'], ['XS', 'S', 'M', 'L', 'XL'], ['Office', 'Casual', 'College'], 'jacket', '#b86f50'],
  ['ff-005', 'Classic Indigo Jeans', 'Jeans', 'Men', 'Blue State', 1899, ['Indigo', 'Black', 'Grey'], ['28', '30', '32', '34', '36'], ['Casual', 'College', 'Office'], 'bottom', '#31506f'],
  ['ff-006', 'Festival Silk Top', 'Tops', 'Women', 'Veda', 1299, ['Gold', 'Rose', 'Teal'], ['XS', 'S', 'M', 'L', 'XL'], ['Festival', 'Traditional events', 'Party'], 'top', '#c99542'],
  ['ff-007', 'White City Shirt', 'Shirts', 'Men', 'North & Row', 1799, ['White', 'Sky', 'Navy'], ['S', 'M', 'L', 'XL', 'XXL'], ['Office', 'Wedding', 'Casual'], 'shirt', '#e6edf0'],
  ['ff-008', 'Rose Studio Top', 'Tops', 'Women', 'Muse', 999, ['Rose', 'Lavender', 'Cream'], ['XS', 'S', 'M', 'L'], ['Casual', 'Party', 'College'], 'top', '#c9929f'],
  ['ff-009', 'Embroidered Festive Kurta', 'Traditional clothing', 'Men', 'Sutra', 2499, ['Emerald', 'Maroon', 'Cream'], ['S', 'M', 'L', 'XL', 'XXL'], ['Wedding', 'Festival', 'Traditional events'], 'shirt', '#28644f'],
  ['ff-010', 'Olive Utility Jacket', 'Jackets', 'Unisex', 'Field', 2999, ['Olive', 'Sand', 'Black'], ['S', 'M', 'L', 'XL'], ['Casual', 'College', 'Office'], 'jacket', '#747652'],
  ['ff-011', 'Oxford Formal Shirt', 'Shirts', 'Men', 'FitFusion', 1699, ['White', 'Blue', 'Charcoal'], ['S', 'M', 'L', 'XL', 'XXL'], ['Office', 'Wedding', 'Casual'], 'shirt', '#f2f0e7'],
  ['ff-012', 'Rust Bomber Jacket', 'Jackets', 'Unisex', 'Aster', 2899, ['Rust', 'Black', 'Olive'], ['S', 'M', 'L', 'XL'], ['Casual', 'College', 'Travel'], 'jacket', '#b36a4c'],
  ['ff-013', 'Mushroom Straight-Leg Jeans', 'Jeans', 'Women', 'Blue State', 1999, ['Taupe', 'Stone', 'Black'], ['26', '28', '30', '32', '34'], ['Casual', 'Office', 'Travel'], 'bottom', '#b89a84'],
  ['ff-014', 'Indigo Chambray Shirt Dress', 'Dresses', 'Women', 'Noir', 3099, ['Indigo', 'Sky', 'White'], ['S', 'M', 'L', 'XL'], ['Casual', 'Office', 'Travel'], 'dress', '#47758e'],
  ['ff-015', 'Graphic Weekend Tee', 'T-shirts', 'Women', 'Form', 1099, ['Black', 'White', 'Rose'], ['XS', 'S', 'M', 'L', 'XL'], ['Casual', 'College', 'Festival'], 'tshirt', '#222222'],
  ['ff-016', 'Scarlet Graphic Tee', 'T-shirts', 'Unisex', 'Muse', 1199, ['Scarlet', 'Black', 'White'], ['S', 'M', 'L', 'XL', 'XXL'], ['Casual', 'College', 'Festival'], 'tshirt', '#b53336'],
  ['ff-017', 'Ivory Knit Sweater', 'Tops', 'Women', 'Field', 2199, ['Ivory', 'Sand', 'Sage'], ['XS', 'S', 'M', 'L', 'XL'], ['Casual', 'Office', 'Travel'], 'sweater', '#c9b9a2'],
  ['ff-018', 'Black Logo Tee', 'T-shirts', 'Unisex', 'Form', 999, ['Black', 'White', 'Grey'], ['XS', 'S', 'M', 'L', 'XL', 'XXL'], ['Casual', 'College', 'Festival'], 'tshirt', '#171719'],
  ['ff-019', 'Fringe Knit Poncho', 'Tops', 'Women', 'Veda', 1899, ['Ivory', 'Beige', 'Brown'], ['S', 'M', 'L'], ['Casual', 'Festival', 'Travel'], 'top', '#d7cabb'],
  ['ff-020', 'Blue Occasion Dress', 'Dresses', 'Women', 'Aster', 3599, ['Blue', 'Navy', 'Grey'], ['S', 'M', 'L', 'XL'], ['Party', 'Wedding', 'Office'], 'dress', '#6f91ad'],
]

export const products = productDetails.map(([id, name, category, gender, brand, price, colours, sizes, occasions, type, overlay]) => ({
  id,
  name,
  category,
  gender,
  brand,
  price,
  colours,
  sizes,
  occasions,
  type,
  overlay,
  ...productAssets[id],
}))

export const sizeCharts = {
  Tops: { XS:{chest:[30,32],waist:[24,26]}, S:{chest:[32,34],waist:[26,28]}, M:{chest:[35,37],waist:[29,31]}, L:{chest:[38,40],waist:[32,34]}, XL:{chest:[41,43],waist:[35,37]} },
  Shirts: { S:{chest:[34,36]}, M:{chest:[37,39]}, L:{chest:[40,42]}, XL:{chest:[43,45]}, XXL:{chest:[46,48]} },
  Dresses: { XS:{bust:[31,33],hip:[33,35]}, S:{bust:[34,36],hip:[36,38]}, M:{bust:[37,39],hip:[39,41]}, L:{bust:[40,42],hip:[42,44]}, XL:{bust:[43,45],hip:[45,47]} }
}
