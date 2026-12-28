// The owner's pixel clothes (Nov 20 2026, wearables.zip): t-shirts / polos, shorts, sneakers / flip-flops and shades
// drawn on the blocky body. Pictures are cut by art-source/wear/pixelwear_cut.py into assets/wear/<id>/ (see there):
// each piece is ONLY that piece (owner: the t-shirt without the shorts, the shorts without the t-shirt), in the bag
// and on the body. A shirt replaces the white sando, shorts replace the navy ones; open polos show the wearer's skin
// (`sk`: those pictures are per skin tone, <pose>_<skin>.png).
// - Shirt / pants / feet: `outfitBody` is wrapped: the frame is drawn, then the pieces over it, for the pose read
//   from the frame key (walk_<skin>_<n>: shoes with a lifted foot; skin_<skin>_bjup: both feet up; sit_*: the
//   sitting picture). Shirt sleeves follow the blocky sleeves (blockybody.js blockySleeve -> `pxwSleeve`).
// - Shades (Eyes slot), hairs (Hair slot) and the Shadow Hood (Head slot, hideHair: photo_wear.js hides the worn
//   hair): WEAR_ART, drawn over the head like other face items / hair / hats, every pose.
// - Names, prices and rarity picked by Claude. Shop WEAR tab; schema.sql shop_prices + keep list + item_info rows.
// Loaded after oldman.js.
// ===== pixel wear =====
const PXW_SKINNED = new Set(['santa_coat', 'santa_glasses', 'ninja_robe', 'goddess_dress', 'dark_goddess_dress', 'green_goddess_dress', 'pink_goddess_dress', 'red_goddess_dress', 'bare_chest', 'bare_legs', 'black_button_polo', 'white_button_polo', 'charcoal_open_shirt', 'white_open_shirt', 'red_open_shirt', 'black_kung_fu_shirt', 'white_kung_fu_shirt', 'six_pack_abs', 'blank_face', 'gold_trim_jacket', 'crimson_trim_jacket', 'silver_trim_jacket', 'caveman_fur', 'warrior_abs', 'warrior_loincloth', 'teal_aloha_shirt', 'red_aloha_shirt', 'teal_board_shorts', 'red_board_shorts', 'cross_stitch_face', 'camo_face_paint', 'scarred_eye', 'grumpy_frown', 'bunny_teeth', 'little_fangs']);
const PXW_LIST = [
  // t-shirts
  ['midnight_tee', 'Midnight Tee', 'shirt', 'Common', 800, 'A plain dark navy t-shirt.'],
  ['brown_tee', 'Brown Tee', 'shirt', 'Common', 800, 'A plain brown t-shirt.'],
  ['gray_tee', 'Gray Tee', 'shirt', 'Common', 800, 'A plain gray t-shirt.'],
  ['green_tee', 'Green Tee', 'shirt', 'Common', 800, 'A plain bright green t-shirt.'],
  ['orange_tee', 'Orange Tee', 'shirt', 'Common', 800, 'A plain orange t-shirt.'],
  ['pink_tee', 'Pink Tee', 'shirt', 'Common', 800, 'A plain pink t-shirt.'],
  ['red_tee', 'Red Tee', 'shirt', 'Common', 800, 'A plain red t-shirt.'],
  ['smiley_tee', 'Smiley Tee', 'shirt', 'Uncommon', 2000, 'A dark navy t-shirt with a big white smile on the chest.'],
  // polos / shirts
  ['black_button_polo', 'Black Button Polo', 'shirt', 'Uncommon', 2500, 'A black polo, open at the collar, with white buttons.'],
  ['white_button_polo', 'White Button Polo', 'shirt', 'Uncommon', 2500, 'A white polo, open at the collar, with gray buttons.'],
  ['charcoal_open_shirt', 'Charcoal Open Shirt', 'shirt', 'Uncommon', 2500, 'A charcoal shirt worn open down the front.'],
  ['white_open_shirt', 'White Open Shirt', 'shirt', 'Uncommon', 2500, 'A white shirt worn open down the front.'],
  ['red_open_shirt', 'Red Open Shirt', 'shirt', 'Uncommon', 2500, 'A red shirt worn open down the front.'],
  ['black_kung_fu_shirt', 'Black Kung Fu Shirt', 'shirt', 'Rare', 5000, 'A black mandarin-collar shirt with yellow knot buttons and trim.'],
  ['white_kung_fu_shirt', 'White Kung Fu Shirt', 'shirt', 'Rare', 5000, 'A white mandarin-collar shirt with dark knot buttons and trim.'],
  // shorts
  ['black_shorts', 'Black Shorts', 'pants', 'Common', 600, 'Plain black shorts.'],
  ['blue_shorts', 'Blue Shorts', 'pants', 'Common', 600, 'Plain blue shorts.'],
  ['lime_shorts', 'Lime Shorts', 'pants', 'Common', 600, 'Bright lime green shorts.'],
  ['orange_shorts', 'Orange Shorts', 'pants', 'Common', 600, 'Bright orange shorts.'],
  ['red_shorts', 'Red Shorts', 'pants', 'Common', 600, 'Bright red shorts.'],
  ['white_shorts', 'White Shorts', 'pants', 'Common', 600, 'Clean white shorts.'],
  // shoes
  ['black_sneakers', 'Black Sneakers', 'feet', 'Uncommon', 1500, 'Black sneakers with white tops.'],
  ['charcoal_sneakers', 'Charcoal Sneakers', 'feet', 'Uncommon', 1500, 'Charcoal sneakers with a white toe.'],
  ['retro_sneakers', 'Retro Sneakers', 'feet', 'Rare', 3500, 'Colourful retro sneakers in teal, blue and red.'],
  ['cloud_sole_sneakers', 'Cloud Sole Sneakers', 'feet', 'Rare', 3500, 'Teal, blue and red retro sneakers on pale gray soles.'],
  ['black_flip_flops', 'Black Flip-Flops', 'feet', 'Common', 400, 'Comfy black flip-flops.'],
  ['gray_flip_flops', 'Gray Flip-Flops', 'feet', 'Common', 400, 'Comfy gray flip-flops.'],
  ['green_flip_flops', 'Green Flip-Flops', 'feet', 'Common', 400, 'Comfy green flip-flops.'],
  ['orange_flip_flops', 'Orange Flip-Flops', 'feet', 'Common', 400, 'Comfy orange flip-flops.'],
  ['red_flip_flops', 'Red Flip-Flops', 'feet', 'Common', 400, 'Comfy red flip-flops.'],
  // shades
  ['black_shades', 'Black Shades', 'face', 'Uncommon', 2500, 'Black square sunglasses with dark green lenses.'],
  ['green_shades', 'Green Shades', 'face', 'Uncommon', 2500, 'Sea-green square sunglasses.'],
  ['yellow_shades', 'Yellow Shades', 'face', 'Uncommon', 2500, 'Bright yellow square sunglasses with lime lenses.'],
  // hair (owner's hair/*.aseprite)
  ['burst_fade', 'Burst Fade', 'hair', 'Rare', 5000, 'Messy dark hair on top, faded short round the sides.'],
  ['wild_fade', 'Wild Fade', 'hair', 'Rare', 5000, 'Big spiky dark hair, long at the back.'],
  ['wild_side_part', 'Wild Side Part', 'hair', 'Rare', 5000, 'Big spiky dark hair with a parting on the side.'],
  ['red_wild_fade', 'Red Wild Fade', 'hair', 'Rare', 6000, 'Big spiky fire-red hair.'],
  ['red_side_part', 'Red Side Part', 'hair', 'Rare', 6000, 'Big spiky fire-red hair with a parting on the side, long at the back.'],
  ['bob_cut', 'Bob Cut', 'hair', 'Uncommon', 4000, 'A big round bob with heavy bangs.'],
  ['good_boy_cut', 'Good Boy Cut', 'hair', 'Uncommon', 3000, 'A neat, tidy cut with straight bangs.'],
  ['silver_wild_fade', 'Silver Wild Fade', 'hair', 'Rare', 6000, 'Big spiky silver-white hair.'],
  ['golden_bob_cut', 'Golden Bob Cut', 'hair', 'Uncommon', 4500, 'A big round golden-blonde bob with heavy bangs.'],
  // set-1: the hood (hides the hair) and the robe
  ['shadow_hood', 'Shadow Hood', 'hat', 'Epic', 8000, 'A deep indigo hood with a red trim. Nothing can be seen inside it. Hides your hair.', { hideHair: true }],
  ['shadow_robe', 'Shadow Robe', 'shirt', 'Epic', 8000, 'A long deep indigo robe with a red line down the front.'],
  // scarves (owner's scarf.zip): the Royal Silk Scarf is the green-black one now (its reaper stays: scarfreaper.js),
  // with a pulsing green glow (PXW_GLOW below)
  ['royal_silk_scarf', 'Royal Silk Scarf', 'neck', 'Epic', 15000, 'A black silk scarf with bright green edges and a green knot, glowing softly. A green-flame reaper flies with you.'],
  ['black_silk_scarf', 'Black Silk Scarf', 'neck', 'Uncommon', 3000, 'A black silk scarf with white stripes, tied at the back.'],
  ['crimson_silk_scarf', 'Crimson Silk Scarf', 'neck', 'Uncommon', 3000, 'A crimson and black silk scarf, tied at the back.'],
  // cap (owner's cap.aseprite)
  ['trucker_cap', 'Trucker Cap', 'hat', 'Uncommon', 2500, 'A navy cap with a white front panel.'],
  // hoodie: the whole top with its hood; worn hair shows only inside the hood (PXW_HOOD below)
  ['gray_hoodie', 'Gray Hoodie', 'shirt', 'Uncommon', 4000, 'A cozy gray hoodie with the hood up. Your hair peeks out of the hood.', { hideHair: true }],
  // (owner, Nov 22 2026: bonnet / frog / topless .aseprite) a beanie worn like any hat (hatfit.js lifts it onto the
  // hair), a frog hood that hides the hair like the Shadow Hood, and a bare chest with abs in the shirt slot (per skin tone)
  ['black_beanie', 'Black Beanie', 'hat', 'Uncommon', 2000, 'A snug black knit beanie with a gray fold.'],
  ['frog_hood', 'Frog Hood', 'hat', 'Rare', 5000, 'A green frog hood with big frog eyes on top. Hides your hair.', { hideHair: true }],
  ['six_pack_abs', 'Six-Pack Abs', 'shirt', 'Rare', 5000, 'No shirt, just a chiselled six-pack.'],
  // (owner, Nov 23 2026: new.zip "add all to wearables, you think of the names") mustaches / beards (Mustache slot),
  // eyeliner (Eyes slot) and 11 hairs; names, prices and rarity by Claude
  ['handlebar_mustache', 'Handlebar Mustache', 'stache', 'Uncommon', 2500, 'A thin brown mustache curled up at both ends.'],
  ['gentleman_mustache', 'Gentleman Mustache', 'stache', 'Uncommon', 3000, 'A thick brown mustache with proud curled tips.'],
  ['button_mustache', 'Button Mustache', 'stache', 'Common', 1500, 'A tiny brown mustache right under the nose.'],
  ['silver_walrus_mustache', 'Silver Walrus Mustache', 'stache', 'Rare', 4000, 'A big bushy silver mustache that spreads past the cheeks.'],
  ['grandpa_beard', 'Grandpa Beard', 'stache', 'Rare', 5000, 'A fluffy white beard and mustache, full of wisdom.'],
  ['lumberjack_beard', 'Lumberjack Beard', 'stache', 'Rare', 5000, 'A full thick brown beard from ear to ear.'],
  ['bold_eyeliner', 'Bold Eyeliner', 'face', 'Uncommon', 2000, 'Sharp dark eyeliner round both eyes.'],
  // (owner, Nov 25 2026: eye-1.aseprite) his animated eyes: 7 frames of 100 ms, glancing round (PXW_ANIM); name / price by Claude
  ['shifty_eyes', 'Shifty Eyes', 'face', 'Rare', 5000, 'Eyes that never sit still: they glance left and right and narrow, over and over.'],
  ['brown_neat_cut', 'Brown Neat Cut', 'hair', 'Uncommon', 3000, 'Short, tidy brown hair with straight bangs.'],
  ['black_neat_cut', 'Black Neat Cut', 'hair', 'Uncommon', 3000, 'Short, tidy black hair with straight bangs.'],
  ['red_neat_cut', 'Red Neat Cut', 'hair', 'Uncommon', 3500, 'Short, tidy red hair with straight bangs.'],
  ['black_wolf_cut', 'Black Wolf Cut', 'hair', 'Rare', 5000, 'Layered black hair down to the neck, bangs over the eyes.'],
  ['messy_wolf_cut', 'Messy Wolf Cut', 'hair', 'Rare', 5000, 'Messy layered black hair with choppy bangs.'],
  ['red_wolf_cut', 'Red Wolf Cut', 'hair', 'Rare', 6000, 'Layered red hair down to the neck, bangs over the eyes.'],
  ['emo_fringe', 'Emo Fringe', 'hair', 'Rare', 5000, 'Long black hair swept over one eye.'],
  ['hime_cut', 'Hime Cut', 'hair', 'Uncommon', 4500, 'Long straight black hair with blunt bangs.'],
  ['flipped_bob', 'Flipped Bob', 'hair', 'Uncommon', 4500, 'A black bob with blunt bangs, flipped out at the ends.'],
  ['cherry_space_buns', 'Cherry Space Buns', 'hair', 'Rare', 6000, 'Cherry-red hair tied up in two round buns.'],
  ['professor_tufts', 'Professor Tufts', 'hair', 'Common', 2000, 'Bald on top, wild tufts on the sides. Very smart looking.'],
  // (owner, Nov 23 2026 b: white-hair, black-shade, faceless; names by Claude)
  ['frost_spikes', 'Frost Spikes', 'hair', 'Rare', 5000, 'Wild icy-white spiky hair that sticks up everywhere.'],
  ['onyx_shades', 'Onyx Shades', 'face', 'Uncommon', 3000, 'Black sunglasses with pitch-black lenses and a little shine.'],
  // (owner, Dec 8 2026: "yung sa faceless dapat sa mask siya hindi sa eye na slot para nalalagyan din ng shades")
  ['blank_face', 'Blank Face', 'mask', 'Epic', 6000, 'No eyes, no mouth, just a nose. Spooky. Takes on your skin colour.'],
  // (owner, Nov 23 2026 c: rockstar.aseprite, afro.aseprite; names by Claude)
  ['rocker_mohawk', 'Rocker Mohawk', 'hair', 'Uncommon', 4000, 'A short spiky black mohawk. Ready to rock.'],
  ['fluffy_afro', 'Fluffy Afro', 'hair', 'Rare', 7000, 'A big, round, soft black afro.'],
  // (owner, Dec 16 2026: hair1-3.aseprite, "add mo sa game yung hair, wag mo lang ilagay sa shop"; names / text by
  // Claude; hair is never in the Shop: PXW_SHOP_OFF)
  ['silver_storm_mane', 'Silver Storm Mane', 'hair', 'Rare', 6000, 'Long silver hair in wild spikes that fall past the ears.'],
  ['golden_swept_cut', 'Golden Swept Cut', 'hair', 'Rare', 6000, 'Golden blond hair swept up and back, with a curl at the side.'],
  ['golden_side_sweep', 'Golden Side Sweep', 'hair', 'Rare', 6000, 'Golden blond hair swept to one side.'],
  // (owner, Dec 18 2026: frog.aseprite + hair.aseprite, "add mo ito sa wearable"; names / text by Claude)
  ['tiny_frog_hood', 'Tiny Frog Hood', 'hat', 'Rare', 5000, 'A snug little green frog hood with two frog eyes on top. Hides your hair.', { hideHair: true }],
  ['red_twin_buns', 'Red Twin Buns', 'hair', 'Rare', 6000, 'Bright red hair tied up in two round buns, with a side lock.'],
  // (Dec 20 2026) the owner's hair3-6, hat, hat2 and brain .aseprite (art-source/wear/pixel/hair/dec20-hair3..6, hat/cowboy-hat,
  // explorer-hat, brain): the hairs are not sold (PXW_SHOP_OFF), the two hats and the brain are
  ['black_bowl_cut', 'Black Bowl Cut', 'hair', 'Rare', 6000, 'Neat black hair cut straight all round, with a short fringe.'],
  ['black_spiky_ponytail', 'Black Spiky Ponytail', 'hair', 'Rare', 6000, 'Black hair with a short fringe and a wild spiky ponytail sticking up at the back.'],
  ['lime_spiky_ponytail', 'Lime Spiky Ponytail', 'hair', 'Rare', 6000, 'Lime-yellow hair with a short fringe and a wild spiky ponytail sticking up at the back.'],
  ['honey_spiky_ponytail', 'Honey Spiky Ponytail', 'hair', 'Rare', 6000, 'Honey-brown hair with a short fringe and a wild spiky ponytail sticking up at the back.'],
  ['cowboy_hat', 'Cowboy Hat', 'hat', 'Rare', 5000, 'A brown cowboy hat with a pinched crown and a curled brim. Yeehaw! Hides your hair.', { hideHair: true }],
  ['explorer_hat', 'Explorer Hat', 'hat', 'Rare', 5000, 'A wide-brimmed brown hat for long trips into the wild. Hides your hair.', { hideHair: true }],
  // (owner, Dec 21 2026: mining_hat.aseprite; name by Claude) its lamp lights the dark round you like a burning Hand Torch
  // (wear/mininghat.js)
  ['mining_hat', 'Mining Hat', 'hat', 'Rare', 6000, 'A yellow hard hat with a lamp on the front. Its lamp lights up the dark all round you, at night and in a Dark Cave. Hides your hair.', { hideHair: true }],
  // (owner, Dec 21 2026: mask1 / military / clown_hair / clown_nose / sad / mouth1 / mouth2 / mask2 .aseprite, "ikaw na mag
  // isip ng naming"; names by Claude) face paints, a nose and a scar in the Face slot, three mouths in the Mustache slot
  // (they change the mouth), a rainbow wig. (owner, Dec 22 2026: "yung camo face gawin mong mask tyaka cross stitch, tyaka
  // grumpy sa mouth ... gawa ka slot para sa ilong para sa clown nose") the paints in the Mask slot, the mouths in the
  // Mouth slot, the nose in its own new Nose slot (wear.js SIDE_SLOTS); old saves are moved (pxwSlotMove below). The face ones take your skin tone (PXW_SKINNED).
  ['cross_stitch_face', 'Cross Stitch Face', 'mask', 'Uncommon', 3000, 'Little stitched X marks round your eyes and mouth.'],
  ['camo_face_paint', 'Camo Face Paint', 'mask', 'Uncommon', 3000, 'Green army stripes painted across your face. Hide in the bushes!'],
  ['scarred_eye', 'Scarred Eye', 'face', 'Uncommon', 3000, 'An old scar down over one eye, shut for good. Tough.'],
  ['clown_nose', 'Clown Nose', 'nose', 'Common', 1500, 'A round red clown nose. Honk honk!'],
  ['grumpy_frown', 'Grumpy Frown', 'mouth', 'Common', 1500, 'A wobbly frown. Somebody woke up on the wrong side of the bed.'],
  ['bunny_teeth', 'Bunny Teeth', 'mouth', 'Common', 1500, 'A big grin with two front teeth poking out.'],
  ['little_fangs', 'Little Fangs', 'mouth', 'Uncommon', 2500, 'A smile with two tiny fangs at the corners.'],
  ['rainbow_clown_wig', 'Rainbow Clown Wig', 'hair', 'Rare', 5000, 'Big fluffy clown hair in red, blue, green, yellow and pink.'],
  ['big_brain', 'Big Brain', 'hat', 'Epic', 8000, 'Your brain, out in the open for everyone to see. Hides your hair.', { hideHair: true }],
  // (owner, Nov 25 2026: new.zip shirt-1..4, messy-hair; names by Claude) three black jackets with a wide flared collar
  // and coloured trim, a furry caveman top (bare skin shows: per skin tone, like all four) and a messy brown mop
  ['gold_trim_jacket', 'Gold Trim Jacket', 'shirt', 'Rare', 6000, 'A black jacket with a wide flared collar, a gold zip and gold trim.'],
  ['crimson_trim_jacket', 'Crimson Trim Jacket', 'shirt', 'Rare', 6000, 'A black jacket with a wide flared collar, a red zip and red trim.'],
  ['silver_trim_jacket', 'Silver Trim Jacket', 'shirt', 'Rare', 6000, 'A black jacket with a wide flared collar, a silver zip and silver trim.'],
  ['caveman_fur', 'Caveman Fur', 'shirt', 'Uncommon', 3000, 'A shaggy brown animal fur, tied on like a caveman. Ooga booga.'],
  // (owner, Dec 3 2026: the jackets' own shorts and shoes, from the same shirt-1..3 files)
  ['gold_trim_shorts', 'Gold Trim Shorts', 'pants', 'Rare', 3000, 'Dark shorts with gold trim, to match the Gold Trim Jacket.'],
  ['gold_trim_boots', 'Gold Trim Boots', 'feet', 'Rare', 3500, 'Dark boots with gold trim, to match the Gold Trim Jacket.'],
  // (owner, Dec 4 2026: crown.aseprite / dress.aseprite; names by Claude)
  ['golden_crown', 'Golden Crown', 'hat', 'Epic', 12000, 'A tall gold crown set with little red, blue and green jewels.'],
  ['goddess_dress', 'Goddess Dress', 'shirt', 'Rare', 4000, 'A flowing cream dress that ties over one shoulder with a gold clasp.'],
  ['goddess_sandals', 'Goddess Sandals', 'feet', 'Rare', 2500, 'Soft cream sandals, to match the Goddess Dress.'],
  ['dark_goddess_dress', 'Dark Goddess Dress', 'shirt', 'Rare', 4000, 'A flowing dark dress that ties over one shoulder with a gold clasp.'],
  ['green_goddess_dress', 'Green Goddess Dress', 'shirt', 'Rare', 4000, 'A flowing green dress that ties over one shoulder with a gold clasp.'],
  ['pink_goddess_dress', 'Pink Goddess Dress', 'shirt', 'Rare', 4000, 'A flowing pink dress that ties over one shoulder with a gold clasp.'],
  ['red_goddess_dress', 'Red Goddess Dress', 'shirt', 'Rare', 4000, 'A flowing red dress that ties over one shoulder with a gold clasp.'],
  ['dark_goddess_sandals', 'Dark Goddess Sandals', 'feet', 'Rare', 2500, 'Soft dark sandals, to match the Dark Goddess Dress.'],
  ['green_goddess_sandals', 'Green Goddess Sandals', 'feet', 'Rare', 2500, 'Soft green sandals, to match the Green Goddess Dress.'],
  ['pink_goddess_sandals', 'Pink Goddess Sandals', 'feet', 'Rare', 2500, 'Soft pink sandals, to match the Pink Goddess Dress.'],
  ['red_goddess_sandals', 'Red Goddess Sandals', 'feet', 'Rare', 2500, 'Soft red sandals, to match the Red Goddess Dress.'],
  ['crimson_trim_shorts', 'Crimson Trim Shorts', 'pants', 'Rare', 3000, 'Dark shorts with crimson trim, to match the Crimson Trim Jacket.'],
  ['crimson_trim_boots', 'Crimson Trim Boots', 'feet', 'Rare', 3500, 'Dark boots with crimson trim, to match the Crimson Trim Jacket.'],
  ['silver_trim_shorts', 'Silver Trim Shorts', 'pants', 'Rare', 3000, 'Dark shorts with silver trim, to match the Silver Trim Jacket.'],
  ['silver_trim_boots', 'Silver Trim Boots', 'feet', 'Rare', 3500, 'Dark boots with silver trim, to match the Silver Trim Jacket.'],
  ['messy_mop', 'Messy Mop', 'hair', 'Rare', 5000, 'A big messy mop of brown hair that goes everywhere.'],
  // (owner, Nov 25 2026: the default character has no sando and no shorts any more) the old default look as items:
  // their pictures are empty (the body frames still have them), wearing one just stops the bare skin being painted there
  ['white_sando', 'White Sando', 'shirt', 'Common', 200, 'A plain white sando, the classic.', { noShop: true }],
  ['navy_shorts', 'Navy Shorts', 'pants', 'Common', 200, 'Plain navy blue shorts, the classic.', { noShop: true }],
  // (owner, Nov 26 2026: banana / orange / clown / spartan / gold-spartan / mask / warrior .aseprite; names, prices by
  // Claude) two fruit suits round the head, a jester hat, two spartan helmets with a red plume, a smiling mask, and the
  // warrior's four pieces (helmet, abs armour = bare chest, loincloth, sandals)
  ['banana_suit', 'Banana Suit', 'hat', 'Rare', 6000, 'A whole banana to wear, your face peeking out of the peel.', { hideHair: true }],
  ['orange_suit', 'Orange Suit', 'hat', 'Rare', 6000, 'A juicy orange slice to wear, your face peeking out.', { hideHair: true }],
  ['jester_hat', 'Jester Hat', 'hat', 'Rare', 5000, 'A blue, green and red jester hat with jingly gold tips.', { hideHair: true }],
  ['spartan_helmet', 'Spartan Helmet', 'hat', 'Epic', 9000, 'A steel spartan helmet with a red crest. This is Balbtopia!', { hideHair: true }],
  ['golden_spartan_helmet', 'Golden Spartan Helmet', 'hat', 'Epic', 15000, 'A shining gold spartan helmet with a red crest.', { hideHair: true }],
  ['smiling_mask', 'Smiling Mask', 'face', 'Rare', 5000, 'A pale mask with a thin red smile. Creepy.'],
  ['warrior_helmet', 'Warrior Helmet', 'hat', 'Rare', 6000, 'A plain steel warrior helmet.', { hideHair: true }],
  ['warrior_abs', 'Warrior Abs', 'shirt', 'Rare', 5000, 'No armour needed: a battle-hard bare chest.'],
  ['warrior_loincloth', 'Warrior Loincloth', 'pants', 'Uncommon', 3000, 'A red warrior loincloth with a brown belt.'],
  ['warrior_sandals', 'Warrior Sandals', 'feet', 'Uncommon', 2500, 'Brown strapped warrior sandals.'],
  // (owner, Nov 27 2026: horn-1.aseprite, "wag mo ilagay sa shop") two blue horns whose shine runs up them and glow
  // now and then (10 frames of 100 ms, PXW_ANIM); NOT sold (noShop); name by Claude. Nov 28: his new file has no hair,
  // "yung horn dapat sa hat": a Hat; "ganun lang din gawin mo sa horn" (like the fruit suits): it stays where he drew
  // it on the head, not lifted onto the hair (hatfit.js `noLift`), the worn hair still showing under it
  ['frost_horns', 'Frost Horns', 'hat', 'Epic', 0, 'Two icy blue horns that shimmer and glow.', { noShop: true, noLift: true }],
  // (owner, Nov 28 2026: devil.aseprite 9 frames, devil2.aseprite 11 frames) two more like them: not sold, not lifted
  // onto the hair; names by Claude
  ['devil_horns', 'Devil Horns', 'hat', 'Epic', 0, 'Two dark curled devil horns with a shine and a purple glow.', { noShop: true, noLift: true }],
  ['azure_horns', 'Azure Devil Horns', 'hat', 'Epic', 0, 'Two blue curled devil horns that shimmer and glow.', { noShop: true, noLift: true }],
  // (Dec 3 2026: the eight Aloha / Board / Beach pieces are sold as the Teal / Red Aloha SETS now: noShop, costumesets.js)
  // (owner, Nov 28 2026: "eto add mo lahat, isipan mo na ng mga name"; names / prices by Claude) eye1 / eye2,
  // girlhair / hair2, the two Hawaiian outfits (4 pieces each), flying boots, jetpack: sold in the Shop
  ['blackout_shades', 'Blackout Shades', 'face', 'Uncommon', 2500, 'Thick black shades with a wide bridge.'],
  ['crimson_shades', 'Crimson Shades', 'face', 'Uncommon', 2500, 'Thick red-tinted shades with a wide bridge.'],
  ['emo_bangs', 'Emo Bangs', 'hair', 'Rare', 5000, 'Long black hair swept over one eye.'],
  ['scene_shag', 'Scene Shag', 'hair', 'Rare', 5000, 'A choppy black shag with spiky bangs.'],
  ['teal_aloha_shirt', 'Teal Aloha Shirt', 'shirt', 'Uncommon', 3000, 'An open teal Hawaiian shirt with yellow flowers over a white tee.', { noShop: true }],
  ['teal_board_shorts', 'Teal Board Shorts', 'pants', 'Uncommon', 2000, 'Teal beach shorts.', { noShop: true }],
  ['teal_beach_sandals', 'Teal Beach Sandals', 'feet', 'Common', 1500, 'Teal strap sandals for the beach.', { noShop: true }],
  ['teal_beach_specs', 'Teal Beach Specs', 'face', 'Uncommon', 2500, 'Teal-framed glasses with light lenses.', { noShop: true }],
  ['red_aloha_shirt', 'Red Aloha Shirt', 'shirt', 'Uncommon', 3000, 'An open dark red Hawaiian shirt with yellow flowers over a white tee.', { noShop: true }],
  ['red_board_shorts', 'Red Board Shorts', 'pants', 'Uncommon', 2000, 'Dark red beach shorts.', { noShop: true }],
  ['red_beach_sandals', 'Red Beach Sandals', 'feet', 'Common', 1500, 'Dark red strap sandals for the beach.', { noShop: true }],
  ['red_beach_specs', 'Red Beach Specs', 'face', 'Uncommon', 2500, 'Dark red-framed glasses with tinted lenses.', { noShop: true }],
  ['sky_boots', 'Sky Boots', 'feet', 'Epic', 15000, 'Dark boots with a blue glow that pulses round your feet. You float high over the ground, bobbing, and can jump once more in the air.', { airJump: true }],
  ['rocket_jetpack', 'Rocket Jetpack', 'back', 'Epic', 20000, 'A green jetpack. Hold Jump to fly up on its flame until the fuel runs out; it refills after a while.', { art: 'rocket_jetpack' }],
  // (owner, same day: "yung sa laser ... gawin mo yan na yung recipe, tapos steel, medyo uncommon, wag mo lagay sa
  // shop"; his updated file: a gray visor) a gray visor with a red laser across: NOT sold, grown from a tree: Red Laser Gate + Steel Block (PXW_SEED)
  ['laser_visor', 'Laser Visor', 'face', 'Uncommon', 0, 'A gray visor with a red laser beam glowing across the eyes.', { noShop: true }],
  // (owner, Dec 1 2026: shades.aseprite, "add mo yan sa game"; name / price by Claude) sold in the Shop
  ['wrap_shades', 'Wraparound Shades', 'face', 'Uncommon', 2500, 'Wide black wraparound shades with a shine on the lenses.'],
  // (owner, Dec 2 2026: dinosaur.aseprite / astronaut.aseprite, "full set ... check mo yung layer pano inilagay") each
  // layer its piece; sold as SETS only (costumesets.js): the Dinosaur Set, and the Astronaut Set that was already in
  // the Shop for the Moons ("yang astronaut ginagamit yan na set para sa moonevent")
  ['dino_hood', 'Dino Hood', 'hat', 'Rare', 0, 'A green dinosaur head with big white teeth. Your face peeks out of its mouth.', { hideHair: true, noShop: true }],
  ['dino_suit', 'Dino Suit', 'shirt', 'Rare', 0, 'A green dinosaur body suit with a long tail.', { noShop: true }],
  ['dino_pants', 'Dino Legs', 'pants', 'Rare', 0, 'Chunky green dinosaur legs.', { noShop: true }],
  ['dino_feet', 'Dino Feet', 'feet', 'Rare', 0, 'Green dinosaur feet with white claws.', { noShop: true }],
  ['astronaut_helmet', 'Space Helmet', 'hat', 'Epic', 0, 'A round white space helmet with a dark visor.', { hideHair: true, noShop: true }],
  ['astronaut_suit', 'Space Suit', 'shirt', 'Epic', 0, 'A white space suit with a control panel on the chest.', { noShop: true }],
  ['astronaut_pants', 'Space Pants', 'pants', 'Epic', 0, 'White space suit pants.', { noShop: true }],
  ['astronaut_boots', 'Space Boots', 'feet', 'Epic', 0, 'Chunky white space boots.', { noShop: true }],
  // (owner, Dec 10 2026: paper_bag*.aseprite + pumpkin_head.aseprite, "add mo lahat sa wearables, kung meron duplicate
  // wag mo na isama": paper_bag = paper_bag_1, one item; names / prices by Claude) paper bags over the whole head (hide
  // the hair), each with its own face drawn on; the pumpkin with the face peeking out (the hair only in the opening)
  ['paper_bag', 'Paper Bag', 'hat', 'Common', 1500, 'A brown paper bag over your head with a bored face drawn on. Hides your hair.', { hideHair: true }],
  ['smiling_paper_bag', 'Smiling Paper Bag', 'hat', 'Common', 1500, 'A brown paper bag over your head with a little smile drawn on. Hides your hair.', { hideHair: true }],
  ['sad_paper_bag', 'Sad Paper Bag', 'hat', 'Common', 1500, 'A brown paper bag over your head with a sad face drawn on. Hides your hair.', { hideHair: true }],
  ['shocked_paper_bag', 'Shocked Paper Bag', 'hat', 'Common', 1500, 'A brown paper bag over your head with a shocked face drawn on. Hides your hair.', { hideHair: true }],
  ['puzzled_paper_bag', 'Puzzled Paper Bag', 'hat', 'Common', 1500, 'A brown paper bag over your head with a puzzled little "o" face. Hides your hair.', { hideHair: true }],
  ['blank_paper_bag', 'Blank Paper Bag', 'hat', 'Common', 1200, 'A plain brown paper bag over your head, nothing drawn on. Hides your hair.', { hideHair: true }],
  ['evil_paper_bag', 'Evil Paper Bag', 'hat', 'Uncommon', 2500, 'A brown paper bag over your head with angry eyes and a wicked grin. Hides your hair.', { hideHair: true }],
  ['pumpkin_head', 'Pumpkin Head', 'hat', 'Rare', 6000, 'A whole orange pumpkin to wear, your face peeking out of the front.', { hideHair: true }],
  // (owner, same day: ninja_set.aseprite) each of his layers its piece; sold as a SET only (costumesets.js Ninja Set)
  ['ninja_mask', 'Ninja Mask', 'hat', 'Rare', 0, 'A black ninja hood and mask, only your eyes showing.', { hideHair: true, noShop: true }],
  ['ninja_robe', 'Ninja Robe', 'shirt', 'Rare', 0, 'A black ninja robe with a red sash.', { noShop: true }],
  ['ninja_pants', 'Ninja Pants', 'pants', 'Rare', 0, 'Black ninja pants.', { noShop: true }],
  ['ninja_tabi', 'Ninja Tabi', 'feet', 'Rare', 0, 'Ninja sandals with split toes.', { noShop: true }],
  ['ninja_scarf', 'Ninja Scarf', 'neck', 'Rare', 0, 'A red ninja scarf with its ends flying out behind.', { noShop: true }],
  // (owner, Dec 27 2026: santa_set.aseprite, "ikaw na bahala mag name"; names by Claude) the Santa Set, one piece per
  // layer of his file (pixelwear_cut.py). (owner, Dec 27 2026 later: "magkaiba yung itsura ... isa isahin ko muna kaya
  // delete mo muna sa game pero yung sa effects stay mo na") the pieces are OUT of the game for now (he redraws them one by
  // one); their art (assets/wear/santa_*) and the cut settings stay for when they come back. The Gift Sack tool and its
  // gifts stay (pxswords.js / santa.js).
  // (owner, Dec 28 2026: one .ase per piece, "yan isa isa mong ilagay") back in, each from its own file; the Eyes and the
  // Glasses are two pieces now (Eyes slot / Mask slot, so both can be worn)
  ['santa_hat', 'Santa Hat', 'hat', 'Epic', 0, 'A red Santa hat with a fluffy white trim and pompom.', { noShop: true }],
  // (owner, Dec 28 2026: raindeer_horn.aseprite) only from Santa's Presents and the Sock Exchange (santaevent.js)
  ['reindeer_antlers', 'Reindeer Antlers', 'hat', 'Epic', 0, "A pair of brown reindeer antlers. Santa's helpers wear them!", { noShop: true, noLift: true }],
  ['santa_hair', 'Santa Hair', 'hair', 'Epic', 0, 'Long snow-white Santa hair.', { noShop: true }],
  ['santa_glasses', 'Santa Glasses', 'face', 'Epic', 0, "Santa's kind, twinkly eyes behind little round reading glasses.", { noShop: true }], // (Dec 28 2026: eyes + glasses in one piece again; Santa Eyes is gone)
  ['santa_beard', 'Santa Beard', 'stache', 'Epic', 0, 'A big fluffy white Santa beard and mustache.', { noShop: true }],
  ['santa_coat', 'Santa Coat', 'shirt', 'Epic', 0, 'A red Santa coat with white trim.', { noShop: true }],
  ['santa_pants', 'Santa Pants', 'pants', 'Epic', 0, 'Red Santa pants with white cuffs.', { noShop: true }],
  ['santa_boots', 'Santa Boots', 'feet', 'Epic', 0, 'Red Santa boots with white tops.', { noShop: true }],
];
// ---------- the bare default character (owner, Nov 25 2026: "the default character has no sando and no pants: make
// the blue shorts and the white sando wearables") ----------
// The body frames (and every clothing picture cut against them) still have the sando and the navy shorts. With the
// shirt slot EMPTY `bare_chest` is painted over the sando, with the pants slot empty (and no dress) `bare_legs` over
// the shorts: the owner's bare body there (bare/default_bare.aseprite by pixelwear_cut.py, per skin tone), in every
// pose outfitBody makes (standing, walking, jumping, sitting). Not items. Not on the Mannequin or the bag icons.
const PXW_BARE = { shirt: 'bare_chest', pants: 'bare_legs' };
// pixels of the old shorts outside the bare body, cut out of the frame first (art-source/wear/bare_erase.py)
const PXW_ERASE = { 'bare_legs:idle': new Image() };
PXW_ERASE['bare_legs:idle'].src = 'assets/wear/bare_legs/erase_idle.png';
function pxwBareFor(key, eq) {
  if (!eq || !key || key === 'icon' || key.startsWith('mann_')) return [];
  const sh = WEAR_BY_ID[eq.shirt],
    dress = sh && (sh.pat === 'dress' || sh.pat === 'pj' || sh.dress),
    out = [];
  if ((!eq.pants && !dress) || PXW_BARE_UNDER[eq.pants] === 'pants') out.push(PXW_BARE.pants);
  if (!eq.shirt || PXW_BARE_UNDER[eq.shirt] === 'shirt') out.push(PXW_BARE.shirt);
  return out;
}
// (owner, Nov 26 2026: "the Warrior Abs has white at the side; in my file there isn't") pieces that are mostly bare
// skin: the bare body is painted under them too (so the old white sando / navy shorts of the body frames can't peek
// out in any pose), then the piece over it
const PXW_PANTS_OVER = new Set(['warrior_loincloth']);
// (owner, Dec 8 2026: "kapag suot ang aloha shirts na teal at red, dapat laging naka overlap yung short dun kaysa sa
// tshirt") shirts whose bottom goes UNDER any pants: the pants are drawn after them
const PXW_SHIRT_UNDER = new Set(['teal_aloha_shirt', 'red_aloha_shirt']);
// (Dec 4 2026: the Goddess Dresses leave the shoulder / side bare: the bare chest under them, so the baked sando never peeks out)
const PXW_BARE_UNDER = { goddess_dress: 'shirt', dark_goddess_dress: 'shirt', green_goddess_dress: 'shirt', pink_goddess_dress: 'shirt', red_goddess_dress: 'shirt', warrior_abs: 'shirt', six_pack_abs: 'shirt', caveman_fur: 'shirt', warrior_loincloth: 'pants' };
// pictures taller than the frame at the top (pixelwear_meta.json "top": the afro's file has 5 more rows over the head)
const PXW_TOP = { reindeer_antlers: 60, santa_hat: 90, santa_hair: 90, paper_bag: 30, smiling_paper_bag: 30, sad_paper_bag: 30, shocked_paper_bag: 30, puzzled_paper_bag: 30, blank_paper_bag: 30, evil_paper_bag: 30, pumpkin_head: 30, ninja_mask: 30, ninja_scarf: 30, dino_hood: 90, fluffy_afro: 30, silver_storm_mane: 90, golden_swept_cut: 90, golden_side_sweep: 90, tiny_frog_hood: 42, red_twin_buns: 42, black_bowl_cut: 90, black_spiky_ponytail: 90, lime_spiky_ponytail: 90, honey_spiky_ponytail: 90, cowboy_hat: 42, explorer_hat: 42, big_brain: 42, mining_hat: 30, cross_stitch_face: 30, camo_face_paint: 30, scarred_eye: 30, clown_nose: 30, grumpy_frown: 30, bunny_teeth: 30, little_fangs: 30, rainbow_clown_wig: 30, banana_suit: 30, orange_suit: 30, jester_hat: 90, spartan_helmet: 90, golden_spartan_helmet: 90, golden_crown: 90, warrior_helmet: 90, frost_horns: 90, devil_horns: 90, azure_horns: 90, blackout_shades: 90, crimson_shades: 90, laser_visor: 90, emo_bangs: 90, scene_shag: 90, teal_beach_specs: 90, red_beach_specs: 90, rocket_jetpack: 48 };
// (Nov 26 2026) pictures wider than the usual 40 px each side (pixelwear_meta.json "side": a plume, a jester hat)
const PXW_SIDE = { reindeer_antlers: 6, jester_hat: 18, golden_spartan_helmet: 42, spartan_helmet: 42 };
const PXW = {}; // id -> { slot, sk }
PXW.bare_chest = { slot: 'shirt', sk: true, bare: true }; // (the bare skin pieces, PXW_BARE above: not items)
PXW.bare_legs = { slot: 'pants', sk: true, bare: true };
const PXW_PAD = 40; // the pictures have 40 px of room each side of the 118 px frame
const PXW_IMG = {};
// a piece's picture for a pose (null until it has loaded)
function pxwImg(id, pose, skin) {
  const p = PXW[id];
  if (!p) return null;
  const k = 'assets/wear/' + id + '/' + pose + (p.sk ? '_' + (SKINS.includes(skin) ? skin : 'porcelain') : '') + '.png';
  let im = PXW_IMG[k];
  if (!im) {
    im = PXW_IMG[k] = new Image();
    im.onload = () => {
      PXW_DONE.clear(); // dressed frames made without it are made again
      for (const a in ARTS) if (a.startsWith(id + ':')) delete ARTS[a]; // shades: their WEAR_ART canvas too
    };
    im.src = k;
  }
  return im.complete && im.naturalWidth ? im : null;
}
// (owner, Dec 4 2026: "lumalabas parin yung dating default na itsura, minsan nalitaw") the bare body is only painted over the
// baked sando / shorts once its pictures have loaded (outfitBody: "still loading" shows the plain frame), so a character drawn in
// that moment showed the old dressed look: load every skin's bare pictures at start, not when the first character is drawn
const PXW_BARE_PICS = [['bare_chest', 'idle'], ['bare_chest', 'sit'], ['bare_chest', 'sleeve_back'], ['bare_chest', 'sleeve_front'], ['bare_legs', 'idle'], ['bare_legs', 'sit']];
for (const sk of SKINS) for (const [id, pose] of PXW_BARE_PICS) pxwImg(id, pose, sk);
// (owner, Dec 6 2026: "lumalabas parin yung dating default looks minsan after login, delete mo na") a skin whose bare
// pictures are not all in yet is not drawn as itself (skinwait.js draws its stand-in), and the loading screen waits for
// the bare pictures of the skins it waits for (SKIN_KEEP + your last skin), so the old sando / shorts body never shows
function pxwBareReady(skin) {
  const sk = SKINS.includes(skin) ? skin : 'porcelain';
  return PXW_BARE_PICS.every(([id, pose]) => !!pxwImg(id, pose, sk));
}
loadAssets = ((prev) =>
  function (...a) {
    const r = prev.apply(this, a);
    let last = '';
    try {
      last = localStorage.getItem(SKIN_LAST_KEY) || '';
    } catch (e) {}
    for (const sk of SKINS) {
      if (!(SKIN_KEEP.includes(sk) || sk === last)) continue;
      for (const [id, pose] of PXW_BARE_PICS) {
        pxwImg(id, pose, sk);
        const im = PXW_IMG['assets/wear/' + id + '/' + pose + (PXW[id].sk ? '_' + sk : '') + '.png'];
        if (!im || (im.complete && im.naturalWidth)) continue;
        pending++;
        bootTotal++;
        let done = false;
        const one = () => {
          if (done) return;
          done = true;
          boot();
        };
        im.addEventListener('load', one);
        im.addEventListener('error', one);
      }
    }
    return r;
  })(loadAssets);
const PXW_ART_SLOTS = ['face', 'hair', 'hat', 'neck', 'stache', 'mask', 'mouth', 'nose']; // (mask / mouth / nose: Dec 22 2026) // drawn over the head as WEAR_ART (the rest change the body frame)
// face pieces that are a "blank face" instead (owner, Nov 23 2026, Blank Face: "just hide the eyes and the mouth";
// "when jumping too, and with the emotes the mouth and eyes stay hidden"): render.js's blank-face drawing (blankFaceOn
// -> blankFace(skin), drawn on the body in every pose: standing, walking, in the air, jumping, swimming, sitting; it
// wins over the joke / angry / emote faces), with this piece's own picture (blankFace wrapper at the end of this file);
// hair, beards and hats still go over it
const PXW_BODY_FACE = new Set(['blank_face']);
// (owner, Nov 27 2026: "ilagay mo yung mismong icon nila na buo") pieces whose bag icon is his own whole picture
// (icon.png: the character wearing it, as in his file), not the Mannequin's head
// (Dec 3 2026: Caveman Fur too: its fur is skin-coloured, so on the grey Mannequin it came out blank)
const PXW_OWN_ICON = new Set(['frost_horns', 'devil_horns', 'azure_horns', 'caveman_fur']);
const PXW_SHOP_OFF = new Set(['shirt', 'pants', 'feet', 'hair']);
const PXW_SHOP_KEEP = new Set();
for (const [id, name, slot, rarity, gold, desc, extra] of PXW_LIST) {
  PXW[id] = { slot, sk: PXW_SKINNED.has(id) };
  const isArt = PXW_ART_SLOTS.includes(slot) && !PXW_BODY_FACE.has(id);
  addWear({ id, name, slot, shop: true, px: true, rarity, desc, ...(isArt ? { art: id } : PXW_BODY_FACE.has(id) ? { blank: true } : {}), ...(extra || {}) });
  // (owner, Dec 3 2026: \"alisin mo na yung mga wearable na damit or hair sa shop, gagamitin pang Balb Pass at set\") clothes and hair
  // are not sold any more: PXW_SHOP_OFF lists the slots, PXW_SHOP_KEEP the ids that stay on sale anyway (Common / Uncommon ones
  // still come from seeds, PXW_SEED)
  if (!(extra && extra.noShop) && !(PXW_SHOP_OFF.has(slot) && !PXW_SHOP_KEEP.has(id))) SHOP.push({ id, gold, cat: 'wear' }); // (noShop: an item that isn't sold)
  // the bag / Shop icon: the piece alone (icon.png, 1 px art), fitted in whole pixels
  const ic = new Image();
  let icon = null;
  ic.onload = () => {
    icon = null;
    if (typeof ICON !== 'undefined') delete ICON[id];
  };
  ic.src = 'assets/wear/' + id + '/icon.png';
  Object.defineProperty(WEAR_ICON, id, {
    configurable: true,
    get() {
      if (icon) return icon;
      // (owner, Nov 23 2026) the piece worn by the Mannequin, cut to its part of the body (pxwMannIcon); until the
      // Mannequin's pictures are in, the piece alone as before
      const m = PXW_OWN_ICON.has(id) ? null : pxwMannIcon(id);
      if (m) return (icon = m);
      const c = document.createElement('canvas');
      // (a whole-figure icon, PXW_OWN_ICON, may be taller than 32: the canvas grows to hold it)
      const N = Math.max(32, (ic.naturalWidth || 0) + 2, (ic.naturalHeight || 0) + 2);
      c.width = c.height = N;
      if (!ic.complete || !ic.naturalWidth) return c;
      const x = c.getContext('2d'),
        k = Math.max(1, Math.floor((N - 2) / Math.max(ic.naturalWidth, ic.naturalHeight)));
      x.imageSmoothingEnabled = false;
      x.drawImage(ic, Math.floor((N - ic.naturalWidth * k) / 2), Math.floor((N - ic.naturalHeight * k) / 2), ic.naturalWidth * k, ic.naturalHeight * k);
      return PXW_ICON_PART[slot] && !PXW_BODY_FACE.has(id) && !PXW_OWN_ICON.has(id) ? c : (icon = c); // (kept only when no Mannequin icon is coming)
    },
  });
  if (isArt)
    // (Nov 23 2026: Blank Face) a skinned piece over the head: the art frame number is the wearer's skin (drawWearArt
    // wrapper below), so every skin tone gets its own cached picture
    WEAR_ART[id] = ({ x, f }) => {
      const im = pxwImg(id, 'idle', PXW[id].sk ? SKINS[f] || 'porcelain' : undefined);
      if (!im) return;
      x.imageSmoothingEnabled = false;
      x.drawImage(im, -PXW_PAD - (PXW_SIDE[id] || 0), -(PXW_TOP[id] || 0));
    };
}
// (Nov 28 2026) pieces grown from a tree (like pxswords.js): the seed, its tree, the recipe (also in farming.json)
// (owner, Dec 3 2026: "the common and uncommon should be seedable / recipes too; add Messy Mop, Messy Wolf Cut, the
// shades, the afro, the flip-flops, the clothes and the shorts") every Common / Uncommon piece above (+ Messy Mop,
// Messy Wolf Cut and Fluffy Afro, Rare) can be grown from a tree too: two seeds, `t` = seconds to grow (Common 150,
// Uncommon 240, Rare 360, Epic 480), seed colours cut from the piece's own picture (art-source/wear/pxw_seed_gen.py). They are
// still sold in the Shop. farming.json has the same trees + recipes (it replaces the built-in ones when it loads).
const PXW_SEED = {
  laser_visor: { rec: ['red_laser_gate', 'steel_block'], col: ['#8a8f98', '#4a4f58', '#ff4a2a'] },
  midnight_tee: { rec: ['wool_block', 'dark_blue_block'], col: ['#24243c', '#171725', '#888895'], t: 150 },
  brown_tee: { rec: ['wool_block', 'brown_block'], col: ['#8c543c', '#553425', '#c1a295'], t: 150 },
  gray_tee: { rec: ['wool_block', 'grey_block'], col: ['#74848c', '#475055', '#b4bdc1'], t: 150 },
  green_tee: { rec: ['wool_block', 'green_block'], col: ['#6cbc34', '#427220', '#afdb91'], t: 150 },
  orange_tee: { rec: ['wool_block', 'orange_block'], col: ['#dc7424', '#854717', '#edb488'], t: 150 },
  pink_tee: { rec: ['wool_block', 'pastel_pink_bg'], col: ['#d47cbc', '#804c72', '#e9b8db'], t: 150 },
  red_tee: { rec: ['wool_block', 'red_block'], col: ['#e41c1c', '#8a1212', '#f18383'], t: 150 },
  smiley_tee: { rec: ['dark_blue_block', 'happy_joy_plaque'], col: ['#24243c', '#171725', '#888895'], t: 240 },
  black_button_polo: { rec: ['quilt_block', 'black_block'], col: ['#040404', '#040404', '#fcccac'], t: 240 },
  white_button_polo: { rec: ['quilt_block', 'white_block'], col: ['#fcfcfc', '#747474', '#ffffff'], t: 240 },
  charcoal_open_shirt: { rec: ['quilt_block', 'dark_grey_block'], col: ['#3c3c3c', '#252525', '#fcccac'], t: 240 },
  white_open_shirt: { rec: ['carpet_block', 'white_block'], col: ['#fcfcfc', '#fcccac', '#ffffff'], t: 240 },
  red_open_shirt: { rec: ['carpet_block', 'red_block'], col: ['#dc0404', '#850404', '#fcccac'], t: 240 },
  black_shorts: { rec: ['carpet_block', 'black_block'], col: ['#2c2c2c', '#040404', '#8c8c8c'], t: 150 },
  blue_shorts: { rec: ['carpet_block', 'blue_block'], col: ['#44449c', '#2a2a5f', '#9999ca'], t: 150 },
  lime_shorts: { rec: ['carpet_block', 'green_block'], col: ['#6cd41c', '#428012', '#afe983'], t: 150 },
  orange_shorts: { rec: ['carpet_block', 'orange_block'], col: ['#fc7414', '#98470d', '#ffb47f'], t: 150 },
  red_shorts: { rec: ['carpet_block', 'red_wallpaper'], col: ['#fc1c1c', '#bc0404', '#ff8383'], t: 150 },
  white_shorts: { rec: ['carpet_block', 'white_wallpaper'], col: ['#fcfcfc', '#989898', '#ffffff'], t: 150 },
  black_sneakers: { rec: ['spring', 'black_block'], col: ['#040404', '#040404', '#ececec'], t: 240 },
  charcoal_sneakers: { rec: ['spring', 'dark_grey_block'], col: ['#3c3c3c', '#252525', '#ececec'], t: 240 },
  black_flip_flops: { rec: ['seashell', 'black_block'], col: ['#3c3c3c', '#252525', '#959595'], t: 150 },
  gray_flip_flops: { rec: ['seashell', 'grey_block'], col: ['#bcbcbc', '#727272', '#dbdbdb'], t: 150 },
  green_flip_flops: { rec: ['seashell', 'green_block'], col: ['#54a41c', '#346412', '#a2ce83'], t: 150 },
  orange_flip_flops: { rec: ['seashell', 'orange_block'], col: ['#dc7424', '#854717', '#edb488'], t: 150 },
  red_flip_flops: { rec: ['seashell', 'red_block'], col: ['#a41c1c', '#641212', '#ce8383'], t: 150 },
  black_shades: { rec: ['glass_pane', 'black_block'], col: ['#1c1c1c', '#121212', '#838383'], t: 240 },
  green_shades: { rec: ['glass_pane', 'green_block'], col: ['#34946c', '#205a42', '#91c5af'], t: 240 },
  yellow_shades: { rec: ['glass_pane', 'dark_yellow_block'], col: ['#ece40c', '#ccc40c', '#f6f17b'], t: 240 },
  bob_cut: { rec: ['hay_bale', 'black_block'], col: ['#646464', '#343434', '#ababab'], t: 240 },
  good_boy_cut: { rec: ['hay_bale', 'dark_brown_block'], col: ['#646464', '#1c1c1c', '#ababab'], t: 240 },
  golden_bob_cut: { rec: ['hay_bale', 'golden_block'], col: ['#fcf434', '#84841c', '#fffa91'], t: 240 },
  black_silk_scarf: { rec: ['wool_block', 'black_block'], col: ['#040404', '#040404', '#fcfcfc'], t: 240 },
  crimson_silk_scarf: { rec: ['wool_block', 'dark_red_block'], col: ['#ac3434', '#040404', '#fcfcfc'], t: 240 },
  trucker_cap: { rec: ['dark_blue_block', 'white_block'], col: ['#2c345c', '#1c2038', '#f4f4fc'], t: 240 },
  gray_hoodie: { rec: ['wool_block', 'grey_wallpaper'], col: ['#848484', '#505050', '#bcbcbc'], t: 240 },
  frog_hood: { rec: ['green_block', 'water_bucket'], col: ['#547c1c', '#14344c', '#dcdcdc'], t: 360 },
  handlebar_mustache: { rec: ['hanging_vines', 'brown_block'], col: ['#8c543c', '#553425', '#c1a295'], t: 240 },
  gentleman_mustache: { rec: ['hanging_vines', 'dark_brown_block'], col: ['#8c543c', '#553425', '#c1a295'], t: 240 },
  button_mustache: { rec: ['hanging_vines', 'dark_orange_block'], col: ['#643c34', '#3d2520', '#ab9591'], t: 150 },
  bold_eyeliner: { rec: ['mannequin', 'black_block'], col: ['#343434', '#202020', '#919191'], t: 240 },
  brown_neat_cut: { rec: ['hay_bale', 'brown_block'], col: ['#8c543c', '#553425', '#c1a295'], t: 240 },
  black_neat_cut: { rec: ['wooden_chair', 'black_block'], col: ['#2c2c2c', '#1c1c1c', '#8c8c8c'], t: 240 },
  red_neat_cut: { rec: ['hay_bale', 'dark_red_block'], col: ['#84444c', '#502a2f', '#bd999e'], t: 240 },
  messy_wolf_cut: { rec: ['hay_bale', 'dark_purple_block'], col: ['#2c2c2c', '#1c1c1c', '#4c4c4c'], t: 360 },
  hime_cut: { rec: ['cherry', 'black_block'], col: ['#2c2c2c', '#1c1c1c', '#8c8c8c'], t: 240 },
  flipped_bob: { rec: ['cherry', 'dark_grey_block'], col: ['#2c2c2c', '#1c1c1c', '#8c8c8c'], t: 240 },
  professor_tufts: { rec: ['hay_bale', 'white_block'], col: ['#2c2c2c', '#1c1c1c', '#4c4c4c'], t: 150 },
  onyx_shades: { rec: ['glass_pane', 'onyx_block'], col: ['#1c1c1c', '#121212', '#ececec'], t: 240 },
  rocker_mohawk: { rec: ['guitar', 'black_block'], col: ['#343c3c', '#202525', '#919595'], t: 240 },
  fluffy_afro: { rec: ['cloud_block', 'black_block'], col: ['#343c3c', '#202525', '#919595'], t: 360 },
  caveman_fur: { rec: ['wool_block', 'dark_brown_block'], col: ['#9c7464', '#5f473d', '#fcccac'], t: 240 },
  messy_mop: { rec: ['hay_bale', 'mud_glob'], col: ['#946c54', '#5a4234', '#c5afa2'], t: 360 },
  warrior_loincloth: { rec: ['hay_bale', 'red_block'], col: ['#8c543c', '#553425', '#fcccac'], t: 240 },
  warrior_sandals: { rec: ['banig_mat', 'brown_block'], col: ['#8c543c', '#553425', '#c1a295'], t: 240 },
  blackout_shades: { rec: ['glass_block', 'dark_grey_block'], col: ['#1c1c1c', '#121212', '#838383'], t: 240 },
  crimson_shades: { rec: ['glass_block', 'dark_red_block'], col: ['#ac3c3c', '#682525', '#d39595'], t: 240 },
  rocket_jetpack: { rec: ['rocket_ship', 'fuel_can'], col: ['#2c540c', '#1c3408', '#fcfcfc'], t: 480 },
  wrap_shades: { rec: ['glass_block', 'black_block'], col: ['#2c2c2c', '#1c1c1c', '#bcbcbc'], t: 240 },
};
for (const [id, { rec, col, t }] of Object.entries(PXW_SEED)) {
  const w = ITEMS[id];
  w.desc += ' ' + w.name + ' = ' + rec.map((r) => (ITEMS[r] ? ITEMS[r].name : r)).join(' + ') + '.';
  ITEMS[id + '_seed'] = { name: w.name + ' Seed', kind: 'seed', from: id, desc: 'Plant it on top of a block to grow a ' + w.name + ' Tree.', rarity: w.rarity };
  SEED_COLOR[id] = col;
  TREE_TIME[id] = t || 360;
  SEED_CHANCE[id] = 0.3;
  const key = [...rec].sort().join('+');
  if (SPLICE[key] && SPLICE[key] !== id) console.error('pixelwear.js: recipe already used: ' + key);
  SPLICE[key] = id;
}
// (owner, Dec 3 2026: the new default_look has no sando and no shorts, "alisin mo na sa game") the old default look pieces are
// retired: not sold, no recipe, and taken out of the bag (ui.js drops retired items); art kept so a worn one still draws
ITEMS.white_sando.retired = true;
ITEMS.navy_shorts.retired = true;
// (Nov 25 2026) animated eye pieces: frame f of ANIM_N (wear.js wearArt) = idle.png (0) or idle_f<f>.png
const PXW_ANIM = { shifty_eyes: [100, 7], frost_horns: [100, 10], devil_horns: [100, 9], azure_horns: [100, 11], rocket_jetpack: [100, 3] }; // (rocket_jetpack: a back piece, drawn behind the body by wear.js drawBehind) // (frost_horns: Nov 27 2026, a hat since Nov 28)
for (const [id, [ms, n]] of Object.entries(PXW_ANIM)) {
  ANIM_N[id] = [ms, n];
  WEAR_ART[id] = ({ x, f }) => {
    const im = pxwImg(id, f ? 'idle_f' + f : 'idle');
    if (!im) return;
    x.imageSmoothingEnabled = false;
    x.drawImage(im, -PXW_PAD - (PXW_SIDE[id] || 0), -(PXW_TOP[id] || 0));
  };
  for (let f = 0; f < n; f++) pxwImg(id, f ? 'idle_f' + f : 'idle'); // (build o: frame 0 too, so no frame starts empty)
}
// shades: start loading now (their WEAR_ART canvas is made again when the picture arrives: pxwImg)
for (const [id, , slot] of PXW_LIST) if (PXW_ART_SLOTS.includes(slot)) pxwImg(id, 'idle');
// ---------- bag / Shop icons on the Mannequin (owner, Nov 23 2026: "use the mannequin as the model, not the full body:
// the head for shades / mustache / hair, the body with both hands for a t-shirt, shorts down to the feet") ----------
// The Mannequin (display.js drawMannequinAt) wears only this piece, drawn at PXW_ICON_Z on a spare canvas, then the
// part's band (PXW_ICON_BAND, fractions of the 41 px character frame from its top; the head band starts above it for
// hats / tall hair) is cut out round what's drawn there. The canvas is kept at that size (iconCanvas shows a picture
// wider than 32 px with its own pixels). null while something isn't loaded yet: it's tried again a moment later.
const PXW_ICON_Z = 3,
  PXW_ICON_PART = { hair: 'head', face: 'head', stache: 'head', mask: 'head', mouth: 'head', nose: 'head', hat: 'head', neck: 'head', shirt: 'body', pants: 'legs', feet: 'legs' },
  PXW_ICON_BAND = { head: [-0.3, 0.6], body: [0.6, 0.86], legs: [0.74, 1.02] };
const PXW_ICON_RETRY = new Set();
function pxwIconRetry(id) {
  if (PXW_ICON_RETRY.has(id)) return;
  PXW_ICON_RETRY.add(id);
  setTimeout(() => {
    PXW_ICON_RETRY.delete(id);
    if (typeof ICON !== 'undefined') delete ICON[id];
    if (typeof renderInv === 'function' && typeof inWorld !== 'undefined' && inWorld) renderInv();
  }, 500);
}
function pxwMannIcon(id) {
  const p = PXW[id],
    part = p && PXW_ICON_PART[p.slot];
  if (!part || PXW_BODY_FACE.has(id) || typeof drawMannequinAt !== 'function' || typeof mannBody !== 'function') return null; // (Blank Face: its own picture, his head)
  const eq = { [p.slot]: id };
  // everything it needs: the Mannequin's body (dressed), and the piece's own picture
  // (the piece first: mannBody keeps what it made, and a body made before the piece's picture came would stay bare)
  // (owner: "the t-shirt WITH its left and right sleeves") a shirt waits for its two sleeve pictures too; every
  // picture is asked for at once, so they load together
  const need = [pxwImg(id, 'idle', p.sk ? MANN_SKIN : undefined)];
  if (p.slot === 'shirt') need.push(pxwImg(id, 'sleeve_back', MANN_SKIN), pxwImg(id, 'sleeve_front', MANN_SKIN));
  if (need.some((im) => !im) || !mannBody(eq)) return pxwIconRetry(id), null;
  const FH = CHAR_H * PXW_ICON_Z,
    W = Math.ceil(FH * 1.2),
    top = Math.ceil(FH * 0.35),
    H = top + Math.ceil(FH * 1.08),
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }),
    oldG = g,
    oldZ = Z;
  try {
    g = x;
    Z = PXW_ICON_Z;
    drawMannequinAt(W / 2, top, eq);
  } catch (e) {
    return null;
  } finally {
    g = oldG;
    Z = oldZ;
  }
  const [b0, b1] = PXW_ICON_BAND[part],
    y0 = Math.max(0, Math.round(top + b0 * FH)),
    y1 = Math.min(H, Math.round(top + b1 * FH)),
    d = x.getImageData(0, y0, W, y1 - y0).data;
  let minX = W,
    maxX = -1,
    minY = y1,
    maxY = -1;
  for (let yy = 0; yy < y1 - y0; yy++)
    for (let xx = 0; xx < W; xx++)
      if (d[(yy * W + xx) * 4 + 3] > 40) {
        if (xx < minX) minX = xx;
        if (xx > maxX) maxX = xx;
        if (yy + y0 < minY) minY = yy + y0;
        if (yy + y0 > maxY) maxY = yy + y0;
      }
  if (maxX < 0) return null;
  // a square round it, a little room on every side
  const side = Math.max(maxX - minX, maxY - minY) + 6,
    cx = (minX + maxX) / 2,
    cy = (minY + maxY) / 2,
    o = document.createElement('canvas');
  o.width = o.height = side;
  const ox = o.getContext('2d');
  ox.imageSmoothingEnabled = false;
  // (only the band: what's above / below it isn't part of this icon)
  ox.save();
  ox.beginPath();
  ox.rect(0, y0 - (cy - side / 2), side, y1 - y0);
  ox.clip();
  ox.drawImage(c, Math.round(cx - side / 2), Math.round(cy - side / 2), side, side, 0, 0, side, side);
  ox.restore();
  if (p.sk) pxwMannGray(ox, side);
  return o;
}
// a skinned piece (Blank Face, Six-Pack Abs, the open shirts) shows porcelain skin: on the gray Mannequin that skin
// becomes its gray (porcelain's tones -> the dummy's: light 215 -> 186, 196 -> 165, 176 -> 133, 135 -> 80)
const PXW_GRAY = [[0, 0], [135, 80], [176, 133], [196, 165], [215.5, 186], [255, 220]];
function pxwMannGray(x, n) {
  const im = x.getImageData(0, 0, n, n),
    d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i],
      gg = d[i + 1],
      b = d[i + 2];
    if (!d[i + 3] || r < 120) continue;
    const kg = gg / r,
      kb = b / r;
    if (kg < 0.5 || kg > 0.86 || kb < 0.5 || kb > 0.8) continue; // not a skin colour
    const l = 0.3 * r + 0.59 * gg + 0.11 * b;
    let k = 1;
    while (k < PXW_GRAY.length - 1 && PXW_GRAY[k][0] < l) k++;
    const [l0, v0] = PXW_GRAY[k - 1],
      [l1, v1] = PXW_GRAY[k],
      v = Math.round(v0 + ((v1 - v0) * (l - l0)) / (l1 - l0));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  x.putImageData(im, 0, 0);
}
// the Mannequin's pictures came in: the icons are made again
if (typeof MANN_IMG !== 'undefined')
  for (const im of Object.values(MANN_IMG))
    im.addEventListener('load', () => {
      for (const [id] of PXW_LIST) pxwIconRetry(id);
    });
// the skin of the character being drawn now (for skinned pieces over the head)
let PXW_SKIN_NOW = 'porcelain',
  PXW_CHAR_NOW = null; // (and the character itself: blockyAirFace wrapper below)
drawCharacter = ((prev) =>
  function (c, ox, oy) {
    const was = PXW_SKIN_NOW,
      wasC = PXW_CHAR_NOW;
    PXW_SKIN_NOW = (c && SKINS.includes(c.skin) && c.skin) || 'porcelain';
    PXW_CHAR_NOW = c || null;
    try {
      return prev(c, ox, oy);
    } finally {
      PXW_SKIN_NOW = was;
      PXW_CHAR_NOW = wasC;
    }
  })(drawCharacter);
// (owner, Nov 25 2026: "the Gold Trim Jacket and the other new shirts lose the part at the neck when jumping") in the
// air render.js draws the jump picture's whole head (the rows above BLOCKY_NECK_ROW) over the body, which covered a
// shirt's collar reaching up past the neck (the jackets' flared collar): the worn pixel shirt's rows above the neck
// are put back over that head picture
const PXW_AIR = new Map();
if (typeof blockyAirFace === 'function')
  blockyAirFace = ((prev) =>
    function (skin, bj) {
      const face = prev(skin, bj),
        id = PXW_CHAR_NOW && PXW_CHAR_NOW.equipped && PXW_CHAR_NOW.equipped.shirt;
      if (!face || !PXW[id]) return face;
      const pic = pxwImg(id, 'idle', skin);
      if (!pic) return face;
      const k = skin + '/' + bj + '/' + id;
      if (PXW_AIR.has(k)) return PXW_AIR.get(k);
      const c = document.createElement('canvas');
      c.width = face.width;
      c.height = face.height;
      const x = c.getContext('2d'),
        nk = typeof BLOCKY_NECK_ROW !== 'undefined' ? BLOCKY_NECK_ROW : 142;
      x.imageSmoothingEnabled = false;
      x.drawImage(face, 0, 0);
      x.drawImage(pic, PXW_PAD, 0, FR.w, nk, 0, 0, FR.w, nk);
      if (PXW_AIR.size > 200) PXW_AIR.clear();
      PXW_AIR.set(k, c);
      return c;
    })(blockyAirFace);
drawWearArt = ((prev) =>
  function (id, top, sc, dy, f, art) {
    const a = art || (WEAR_BY_ID[id] && WEAR_BY_ID[id].art);
    if (f === undefined && PXW[a] && PXW[a].sk && PXW_ART_SLOTS.includes(PXW[a].slot)) f = Math.max(0, SKINS.indexOf(PXW_SKIN_NOW));
    return prev(id, top, sc, dy, f, art);
  })(drawWearArt);

// the pose of a body frame, from its key
function pxwPose(key, im) {
  if (im && im.width > FR.w + 20) return 'sit';
  if (/^walk(step)?_[a-z]+_(\d+)$/.test(key)) return +key.split('_').pop() < 6 ? 'walk0' : 'walk1';
  if (/_bjup$/.test(key)) return 'up';
  return 'idle';
}
function pxwSkin(key) {
  if (key && key.startsWith('mann_')) return typeof MANN_SKIN !== 'undefined' ? MANN_SKIN : 'porcelain';
  const s = (key || '').split('_')[1];
  return SKINS.includes(s) ? s : 'porcelain';
}
const PXW_DONE = new Map();
outfitBody = ((prev) =>
  function (im, key, eq, bands) {
    // (Nov 25 2026) the bare skin pieces go first (under the shoes)
    // (owner, Nov 26 2026: "the pants overlap the abs") a low-cut piece like the Warrior Abs reaches one row into the
    // waist; pants in PXW_PANTS_OVER go after the shirt so their waistband shows, as in the .aseprite
    const order = eq && (PXW_PANTS_OVER.has(eq.pants) || PXW_SHIRT_UNDER.has(eq.shirt)) ? ['feet', 'shirt', 'pants'] : ['pants', 'feet', 'shirt'];
    const ids = [...pxwBareFor(key, eq), ...(eq ? order.map((s) => eq[s]).filter((id) => PXW[id]) : [])];
    if (!ids.length || !im || !im.width) return prev(im, key, eq, bands);
    const eq2 = Object.assign({}, eq);
    for (const s of ['shirt', 'pants', 'feet']) if (PXW[eq2[s]]) eq2[s] = null;
    const base = prev(im, key, eq2, bands),
      pose = pxwPose(key, im),
      skin = pxwSkin(key),
      k = key + '|' + ids.join('|') + '|' + (eq2.shirt || '') + '|' + (eq2.pants || '') + '|' + (eq2.feet || '');
    if (PXW_DONE.has(k)) return PXW_DONE.get(k);
    const pics = ids.map((id) => pxwImg(id, PXW[id].slot === 'feet' || pose === 'sit' ? pose : 'idle', skin));
    // the bare legs: the shoes' rows are under them, so they go first; order is pants-bare, shirt-bare, then the rest
    if (pics.some((p) => !p)) {
      // still loading: the pieces that are here are drawn anyway (not kept), the bare body first, so the baked sando / shorts
      // never show while a worn piece's picture is on its way
      // (owner, Dec 13 2026: "lumilitaw parin yung sando at short na blue kapag nagsusuot ng ibang suot, lalo na bagong
      // bukas o login") a WORN shirt / pants still loading left the baked sando / shorts showing (the bare body is only
      // under an empty slot): while it loads the bare body of its slot is painted instead, then the worn pieces already in
      const fill = [];
      for (const [i, id] of ids.entries()) {
        if (pics[i] || PXW[id].bare) continue;
        const b = PXW[id].slot === 'shirt' ? PXW_BARE.shirt : PXW[id].slot === 'pants' ? PXW_BARE.pants : null;
        if (b && !ids.includes(b) && !fill.includes(b)) fill.push(b);
      }
      const bareIds = [...fill, ...ids.filter((id) => PXW[id].bare)],
        part = [
          ...bareIds.map((id) => [id, pxwImg(id, pose === 'sit' ? pose : 'idle', skin)]),
          ...ids.map((id, i) => (pics[i] && !PXW[id].bare ? [id, pics[i]] : null)).filter(Boolean),
        ].filter((p) => p && p[1]);
      if (!part.length) return base;
      const pc = document.createElement('canvas');
      pc.width = base.width;
      pc.height = base.height;
      const px = pc.getContext('2d');
      px.imageSmoothingEnabled = false;
      px.drawImage(base, 0, 0);
      const pdx = base.width > FR.w + 20 ? 0 : -PXW_PAD;
      for (const [id, pic] of part) {
        const er = PXW[id].bare && PXW_ERASE[id + ':' + (pose === 'sit' ? 'sit' : 'idle')];
        if (er && er.complete && er.naturalWidth) {
          px.globalCompositeOperation = 'destination-out';
          px.drawImage(er, pdx, 0);
          px.globalCompositeOperation = 'source-over';
        }
        px.drawImage(pic, pdx, 0);
      }
      return pc;
    }
    const c = document.createElement('canvas');
    c.width = base.width;
    c.height = base.height;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(base, 0, 0);
    const dx = base.width > FR.w + 20 ? 0 : -PXW_PAD;
    for (const id of ids) {
      const er = PXW[id].bare && PXW_ERASE[id + ':' + (pose === 'sit' ? 'sit' : 'idle')];
      if (er && er.complete && er.naturalWidth) {
        x.globalCompositeOperation = 'destination-out';
        x.drawImage(er, dx, 0);
        x.globalCompositeOperation = 'source-over';
      }
    }
    for (const p of pics) x.drawImage(p, dx, 0);
    if (PXW_DONE.size > 300) PXW_DONE.clear();
    PXW_DONE.set(k, c);
    return c;
  })(outfitBody);
// the shirt's sleeve over a blocky sleeve (same crop and place as <skin>/sleeve_back|front.png)
function pxwSleeve(c, name) {
  const id = (c && c.equipped && c.equipped.shirt) || (c && c.equipped ? PXW_BARE.shirt : null);
  return PXW[id] ? pxwImg(id, name, c.skin) : null;
}

// ---------- shirts with a hood the hair shows through (owner, Nov 20 2026: the Gray Hoodie) ----------
// With a hairstyle on, the hair shows ONLY inside the hood's face opening (hood_hole.png) and the hood without its
// inner rim (hood_idle.png) goes over it; with no hair, the hood with its rim (hood_nohair.png). The item has
// `hideHair` (photo_wear.js hides the back of long hair, hatfit.js lifts no hat). Order: face pieces / mouth / neck...,
// the hood, the hair over it cut to the opening + the hood's dark inner outline, a hat, then the eyes slot on top.
// This drawWorn wrapper is put on at DOMContentLoaded, so it is outside every other one (hatfit.js, photo_wear.js).
const PXW_HOOD = new Set(['gray_hoodie']);
// hats the hair shows BELOW (owner, Nov 20 2026, the Trucker Cap: "like the hoodie, only under the cap"): the hair is
// cut to hair_hole.png (under the cap) and the cap drawn over it; `hideHair` keeps hatfit.js from lifting it
// (the Trucker Cap was tried this way and put back to a normal hat on the hair: owner, "it looked bad"; the set is
// kept for a later hat that needs it; its hat then needs a hair_hole.png, pixelwear_cut.py `CAP_HAIR_HOLE`)
// (owner, Nov 26 2026: "the hair only in the open parts round the face") the fruit suits, the helmets, the jester hat
const PXW_CAP_HAIR = new Set(['pumpkin_head', 'banana_suit', 'orange_suit', 'spartan_helmet', 'golden_spartan_helmet', 'warrior_helmet', 'jester_hat']);
for (const id of PXW_CAP_HAIR) pxwImg(id, 'hair_hole');
// (owner, Nov 22 2026: "with the bonnet only the hair UNDER it shows, the curve at the bottom; remove the bits at the
// sides") hats that sit on the hair as usual (lifted by hatfit.js's hairLift) but show the worn hair ONLY in a strip
// right under the hat's bottom edge, following its curve: in each column the hat covers, from just under the lifted
// hat down to `PXW_FRINGE[id]` body px under where the hat's bottom is on the bald head. Hair beside the hat (spikes,
// side locks), under the part of the hat that curves down at the back (`PXW_FRINGE_FRONT`) and lower down is cut off. The mask is made from the hat's own picture.
const PXW_FRINGE = { black_beanie: 12 },
  PXW_FRINGE_FRONT = 14; // body px the hat's bottom may be lower than its highest bottom row and still show hair under it
const PXW_FRINGE_HOLE = new Map();
function pxwFringeHole(id, lift) {
  const key = id + ':' + lift;
  if (PXW_FRINGE_HOLE.has(key)) return PXW_FRINGE_HOLE.get(key);
  const im = pxwImg(id, 'idle');
  if (!im) return null;
  const W = im.width,
    H = im.height,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, W, H).data;
  x.clearRect(0, 0, W, H);
  x.fillStyle = '#fff';
  const low = [];
  for (let i = 0; i < W; i++) {
    low[i] = -1;
    for (let j = H - 1; j >= 0; j--)
      if (d[(j * W + i) * 4 + 3] > 0) {
        low[i] = j;
        break;
      }
  }
  const top = Math.min(...low.filter((v) => v >= 0));
  for (let i = 0; i < W; i++) {
    const lo = low[i];
    // only the front, where the hat's bottom edge is near its highest (over the forehead): no hair under the part
    // that curves down at the back / side of the head
    if (lo < 0 || lo > top + PXW_FRINGE_FRONT) continue;
    const y0 = lo + 1 - lift,
      y1 = lo + 1 + PXW_FRINGE[id];
    x.fillRect(i, y0, 1, y1 - y0);
  }
  PXW_FRINGE_HOLE.set(key, c);
  return c;
}
const PXW_GLOW = { royal_silk_scarf: true };
for (const id in PXW_GLOW) pxwImg(id, 'glow');
// (Nov 28 2026: flyingboots.aseprite) the Sky Boots' blue glow round the feet: his 'effects' layers, 7 frames of 100 ms
// (glow_f0..6.png, frame size), drawn over the feet
const PXW_FEET_GLOW = { sky_boots: 7 };
for (const id in PXW_FEET_GLOW) for (let f = 0; f < PXW_FEET_GLOW[id]; f++) pxwImg(id, 'glow_f' + f);
let PXW_HAIR_CV = null;
for (const id of PXW_HOOD) for (const p of ['hood_idle', 'hood_nohair', 'hood_hole']) pxwImg(id, p);
addEventListener('DOMContentLoaded', () => {
  drawWorn = ((prev) =>
    function (c, top, sc, dy = 0) {
      const eq = (c && c.equipped) || {};
      // the Royal Silk Scarf's glow: under the scarf, pulsing (owner, Nov 20 2026)
      const glow = PXW_GLOW[eq.neck] ? pxwImg(eq.neck, 'glow') : null;
      if (glow) {
        const k = sc * Z,
          a0 = g.globalAlpha;
        g.globalAlpha = a0 * (0.55 + 0.35 * Math.sin(now / 420));
        g.drawImage(glow, (-FR.w / 2 - PXW_PAD) * k, top + dy * k, glow.width * k, glow.height * k);
        g.globalAlpha = a0;
      }
      const fg = PXW_FEET_GLOW[eq.feet] ? pxwImg(eq.feet, 'glow_f' + (Math.floor(now / 100) % PXW_FEET_GLOW[eq.feet])) : null;
      if (fg) {
        // (crisp, like his file: the glow fades in / out by its own frames' cel opacity, pixelwear_cut.py)
        const k = sc * Z,
          sm = g.imageSmoothingEnabled;
        g.imageSmoothingEnabled = false;
        g.drawImage(fg, (-FR.w / 2 - PXW_PAD) * k, top + dy * k, fg.width * k, fg.height * k);
        g.imageSmoothingEnabled = sm;
      }
      const isHood = PXW_HOOD.has(eq.shirt),
        isCap = !isHood && PXW_CAP_HAIR.has(eq.hat),
        fringe = !isHood && !isCap && PXW_FRINGE[eq.hat] && eq.hair && ITEMS[eq.hair] && !(WEAR_BY_ID[eq.shirt] && WEAR_BY_ID[eq.shirt].hideHair);
      if (!isHood && !isCap && !fringe) return prev(c, top, sc, dy);
      // the beanie: lifted onto the hair like hatfit.js does, the hair cut to the strip under its bottom edge
      const lift = fringe && typeof hairLift === 'function' ? hairLift(eq.hair, prev) : 0;
      const id = isHood ? eq.shirt : eq.hat,
        hair = eq.hair && ITEMS[eq.hair] ? eq.hair : null,
        hood = isHood ? pxwImg(id, hair ? 'hood_idle' : 'hood_nohair') : null,
        hole = !hair ? null : fringe ? pxwFringeHole(id, lift) : pxwImg(id, isHood ? 'hood_hole' : 'hair_hole'),
        k = sc * Z,
        x0 = (-FR.w / 2 - PXW_PAD) * k,
        y0 = top + dy * k,
        only = (e) => {
          const a = Object.create(c);
          a.equipped = e;
          prev(a, top, sc, dy);
        };
      only({ ...eq, hat: null, hair: null, face: null }); // mustache, mouth, neck, ear... (the shirt hides no hair here)
      if (eq.face) only({ face: eq.face }); // (Dec 8 2026: the eye piece under the hood / hair / hat, was drawn last)
      const smooth = g.imageSmoothingEnabled;
      g.imageSmoothingEnabled = false;
      // the hood first, then the hair over its opening and its dark inner outline (hood_hole.png): no line between
      if (hood) g.drawImage(hood, x0, y0, hood.width * k, hood.height * k);
      if (hair && hole && (hood || isCap || fringe)) {
        // the hair alone on a canvas the size of the hood picture, cut to the opening, then put in place
        const W = Math.max(1, Math.ceil(hole.width * k)),
          H = Math.max(1, Math.ceil(hole.height * k));
        const cv2 = PXW_HAIR_CV || (PXW_HAIR_CV = document.createElement('canvas'));
        if (cv2.width !== W || cv2.height !== H) {
          cv2.width = W;
          cv2.height = H;
        }
        const main = g,
          x2 = cv2.getContext('2d');
        x2.setTransform(1, 0, 0, 1, 0, 0);
        x2.clearRect(0, 0, W, H);
        x2.setTransform(1, 0, 0, 1, -x0, -y0);
        x2.imageSmoothingEnabled = false;
        g = x2;
        try {
          only({ hair });
        } finally {
          g = main;
        }
        x2.setTransform(1, 0, 0, 1, 0, 0);
        x2.globalCompositeOperation = 'destination-in';
        x2.drawImage(hole, 0, 0, hole.width * k, hole.height * k); // (the same size as the hood is drawn)
        x2.globalCompositeOperation = 'source-over';
        g.drawImage(cv2, x0, y0, W, H);
      }
      g.imageSmoothingEnabled = smooth;
      if (fringe && !hole) only({ hair }); // (beanie picture not loaded yet: the hair as it is)
      if (fringe && lift) {
        g.save();
        g.translate(0, -lift * k);
        only({ hat: eq.hat });
        g.restore();
      } else if (eq.hat) only({ hat: eq.hat });
    })(drawWorn);
});

// ---------- the Blank Face picture (PXW_BODY_FACE) for render.js blankFace(skin) ----------
// pixelwear_cut.py 'blank/': the eyes and mouth in plain skin, the eyebrows in the mouth's colour, per skin tone, on
// the body frame's grid (the pictures have PXW_PAD of room each side). Until it has loaded: the old skin-coloured box.
const PXW_BLANK = {};
blankFace = ((prev) =>
  function (skin) {
    const sk = SKINS.includes(skin) ? skin : 'porcelain',
      pic = pxwImg('blank_face', 'idle', sk);
    if (!pic) return prev(skin);
    if (PXW_BLANK[sk]) return PXW_BLANK[sk];
    const c = document.createElement('canvas');
    c.width = FR.w;
    c.height = FR.h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(pic, -PXW_PAD, 0);
    return (PXW_BLANK[sk] = c);
  })(blankFace);
for (const s of SKINS) pxwImg('blank_face', 'idle', s); // (loaded ahead: no box showing for a moment)

// the Mannequin (display.js mannBody): what each pixel of its body frame is under the worn pixel clothes, W x H:
// 1 = clothes (keep), 2 = skin shown by a piece (an open shirt's chest: the gray dummy), 0 = not covered. A pixel shirt /
// shorts picture leaves out what is the same as the bare body's tank top / shorts under it (pixelwear_cut.py piece()),
// so their places (assets/character/mannequin/mask_shirt|mask_pants.png, art-source/wear/mann_masks.py) count as clothes
// too. null when none / loading.
const PXW_SKIN_LIKE = (r, gg, b) => r >= 120 && gg / r >= 0.5 && gg / r <= 0.86 && b / r >= 0.5 && b / r <= 0.8;
const PXW_MANN_MASK = {};
for (const n of ['shirt', 'pants']) {
  const im = (PXW_MANN_MASK[n] = new Image());
  im.onload = () => typeof MANN_BODY !== 'undefined' && MANN_BODY.clear();
  im.src = 'assets/character/mannequin/mask_' + n + '.png';
}
const PXW_MANN_KEEP = new Set(['caveman_fur']);
function pxwWornMask(eq, W, H) {
  const slots = ['pants', 'feet', 'shirt'].filter((s) => eq && PXW[eq[s]]);
  if (!slots.length) return null;
  const pics = slots.map((s) => pxwImg(eq[s], 'idle', MANN_SKIN)),
    masks = slots.filter((s) => PXW_MANN_MASK[s]).map((s) => PXW_MANN_MASK[s]);
  if (pics.some((pc) => !pc) || masks.some((m) => !m.complete || !m.naturalWidth)) return null;
  const read = (ims) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = false;
    for (const im of ims) x.drawImage(im, -PXW_PAD, 0);
    return x.getImageData(0, 0, W, H).data;
  };
  const area = masks.length ? read(masks) : null,
    d = read(pics),
    m = new Uint8Array(W * H);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) {
    if (area && area[i + 3] >= 60) m[j] = 1;
    if (d[i + 3] >= 60) m[j] = PXW_SKIN_LIKE(d[i], d[i + 1], d[i + 2]) ? 2 : 1;
  }
  // (owner, Dec 3 2026: wearables must work on the Mannequin) a piece whose own colours look like skin (the Caveman Fur is
  // brown) was turned into the gray dummy; its pixels are all its own, so they all stay
  const keep = slots.filter((s) => PXW_MANN_KEEP.has(eq[s]));
  if (keep.length) {
    const kd = read(keep.map((s) => pxwImg(eq[s], 'idle', MANN_SKIN)));
    for (let i = 0, j = 0; i < kd.length; i += 4, j++) if (kd[i + 3] >= 60) m[j] = 1;
  }
  return m;
}

// ---------- a mustache's own mouth (owner, Dec 1 2026: "yung mga bigote kung ano itsura ng bibig dun dapat ganon mo
// itsura ng character kapag naka suot babalik sa normal kapag inalis") ----------
// pixelwear_cut.py saves, for the mustaches whose file has a mouth different from the bare body's, mouth_<skin>.png:
// the bare mouth painted over in plain skin and his file's mouth on it, on the body frame's grid. Drawn on the plain
// face (render.js calls drawTalk only there: not angry / swimming / in the air / a joke or blank face), before the
// talking mouth (which still opens over it) and under the mustache (drawn later with the worn things).
const PXW_STACHE_MOUTH = new Set(['handlebar_mustache', 'gentleman_mustache', 'button_mustache', 'grandpa_beard', 'santa_beard']);
const PXW_MOUTH_IMG = {};
function pxwStacheMouth(id, skin) {
  const k = 'assets/wear/' + id + '/mouth_' + (SKINS.includes(skin) ? skin : 'porcelain') + '.png';
  let im = PXW_MOUTH_IMG[k];
  if (!im) (im = PXW_MOUTH_IMG[k] = new Image()), (im.src = k);
  return im.complete && im.naturalWidth ? im : null;
}
drawTalk = ((prev) =>
  function (c, top, sc, dy, ...a) {
    const id = c && c.equipped && c.equipped.stache;
    if (id && PXW_STACHE_MOUTH.has(id)) {
      const im = pxwStacheMouth(id, c.skin),
        k = sc * Z;
      if (im) {
        const sm = g.imageSmoothingEnabled;
        g.imageSmoothingEnabled = false;
        g.drawImage(im, (-FR.w / 2 - PXW_PAD) * k, top + (dy || 0) * k, im.width * k, im.height * k);
        g.imageSmoothingEnabled = sm;
      }
    }
    return prev(c, top, sc, dy, ...a);
  })(drawTalk);

// (Dec 22 2026) a save that still wears one of these in its old slot: moved to the new one (if free; else just taken
// off, it stays in the bag)
setInterval(() => {
  if (typeof equipped === 'undefined' || !equipped) return;
  for (const [old, id] of [['face', 'cross_stitch_face'], ['face', 'camo_face_paint'], ['face', 'clown_nose'], ['stache', 'grumpy_frown'], ['stache', 'bunny_teeth'], ['stache', 'little_fangs']]) {
    if (equipped[old] !== id) continue;
    const to = PXW[id].slot;
    equipped[old] = null;
    if (!equipped[to]) equipped[to] = id;
  }
}, 2000);
