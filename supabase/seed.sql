-- Reference data. Brands start as 'listed' (public listings only) until the
-- PAM confirms the relationship.
insert into public.categories (id, name, summary, sort_order) values
  ('marble-look', 'Marble look', 'Veined whites, soft greys and warm golds', 1),
  ('stone-look', 'Stone look', 'Quiet, honest textures drawn from quarried stone', 2),
  ('wood-look', 'Wood look', 'The warmth of timber with the ease of porcelain', 3),
  ('concrete', 'Concrete finishes', 'Seamless, architectural and calm', 4),
  ('glossy', 'Glossy surfaces', 'Polished faces that carry light across a room', 5),
  ('matte', 'Matte finishes', 'Soft to the eye, easy underfoot', 6),
  ('large-format', 'Large format', 'Fewer joints, bigger gestures', 7),
  ('bathroom-wall', 'Bathroom walls', 'Wall tiles for wet and quiet rooms', 8),
  ('outdoor', 'Outdoor', 'Textured surfaces for terraces, paths and elevations', 9)
on conflict (id) do nothing;

insert into public.brands (id, name, relationship, sort_order) values
  ('kajaria', 'Kajaria', 'listed', 1),
  ('rak-ceramics', 'RAK Ceramics', 'listed', 2),
  ('somany', 'Somany', 'listed', 3),
  ('johnson', 'Johnson', 'listed', 4),
  ('essco', 'Essco', 'listed', 5),
  ('franke-faber', 'Franke Faber', 'listed', 6)
on conflict (id) do nothing;
