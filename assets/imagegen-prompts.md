# Astra portrait — image edit

Tanggal: 9 Oktober 2026. Mode: built-in image_gen; edit foto pengguna, transparent_background=true; num_last_images_to_include=1.

Output terpilih: assets/astra-portrait.png (1199 × 1312, RGBA). Alpha diverifikasi benar-benar transparan. Foto dipakai sebagai aset; kartu, tali, dan animasi dibuat di frontend.

## Prompt final

Use case: background-extraction.
Asset type: transparent cutout portrait for a professional personal portfolio hero and hanging namecard.
Input image 1 is the edit target: the user's attached photograph. Extract ONLY the central young man wearing black sunglasses and a black T-shirt. Preserve his exact recognizable face, facial proportions, skin tone, hairstyle, sunglasses, expression and black T-shirt. This is background removal, not a new portrait or identity redesign.
Remove the roof, beams, surroundings, every other person, the arm and hand belonging to the other person draped over his left shoulder, and all foreground people. Where that other person's hand overlaps his shirt, cleanly restore only the black T-shirt underneath, without changing his face or body proportions.
Composition: clean head-and-upper-torso cutout, centered, head fully included with no hair clipping, crop naturally around mid torso; do not include phones or other people's hands. Sharp natural hair silhouette, realistic fine edges, no halo. Retain photographic realism; gently balance the original warm lighting for clean presentation on charcoal #22252B and soft lavender #D7CAFF backgrounds. No added text, card, lanyard, objects, border, vignette, or shadow baked into the image. The website will construct the namecard separately. Output PNG with a genuinely transparent alpha background.
