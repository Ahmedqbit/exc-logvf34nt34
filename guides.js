/* Built-in exercise notes shown by the (?) button.
   a = what it is, s = how to do it (steps), c = cautions to avoid injury,
   q = words used for the YouTube / web tutorial search links.
   Notes you edit inside the app are saved with the exercise and override these.
   General guidance only — not medical advice. */
window.GUIDES = {
  /* ---------- PULL ---------- */
  scap: {
    a: 'Hang from a bar and pull your shoulder blades down and together without bending your arms. It trains the first part of every pull-up and keeps the shoulders healthy.',
    s: ['Hang from a pull-up bar, hands shoulder-width, arms straight.', 'Without bending your elbows, pull your shoulder blades down and back so your body rises a few centimetres.', 'Hold for a second at the top with your chest slightly up.', 'Lower slowly back to a full, relaxed hang.'],
    c: ['Keep your elbows straight. The movement comes from the shoulder blades only.', 'Do not shrug up toward your ears.', 'Move slowly. Jerky reps strain the shoulder joint.'],
    q: 'scapular pull ups',
  },
  pullup: {
    a: 'Overhand-grip bodyweight pull to the bar. The main back (lats) and biceps builder.',
    s: ['Grip the bar overhand, a little wider than your shoulders.', 'Start from a full hang and set your shoulders down, like a scapula pull.', 'Pull your chest toward the bar, driving your elbows down to your sides.', 'Get your chin over the bar, then lower under control to a full hang.'],
    c: ['Do not kip or swing.', 'If full reps are not there yet, use negatives (jump up, lower over 3–5 seconds) or a band.', 'Stop if you feel sharp pain at the front of the shoulder or in the elbow.'],
    q: 'pull up proper form',
  },
  chinup: {
    a: 'Pull-up with an underhand grip (palms facing you). Uses more biceps than a pull-up and is usually a bit easier.',
    s: ['Grip the bar underhand, hands about shoulder-width.', 'Start from a full hang with your shoulders set down.', 'Pull until your chin passes the bar, elbows close to your body.', 'Lower slowly to a straight-arm hang.'],
    c: ['Avoid a very narrow grip if your wrists or elbows complain.', 'Control the lowering. Dropping fast stresses the elbows.', 'Negatives are a good way to build up reps.'],
    q: 'chin up proper form',
  },
  dbrow: {
    a: 'One-arm dumbbell row with your other hand and knee on a bench. Builds the lats and mid back.',
    s: ['Put one knee and the same-side hand on a bench, back flat and roughly parallel to the floor.', 'Hold the dumbbell in the other hand with the arm hanging straight.', 'Pull the dumbbell toward your hip, keeping the elbow close to your body.', 'Squeeze the shoulder blade at the top, then lower slowly to a full stretch.'],
    c: ['Keep your back flat. Do not twist your torso to heave the weight.', 'Pull toward the hip, not the chest. This works the lats and spares the shoulder.', 'Use a weight you can move without jerking.'],
    q: 'single arm dumbbell row',
  },
  bbcurl: {
    a: 'Standing biceps curl with a straight barbell.',
    s: ['Stand tall and hold the bar underhand at shoulder width, arms straight.', 'Keep your elbows pinned at your sides.', 'Curl the bar up to your shoulders by bending only at the elbows.', 'Lower slowly until your arms are straight again.'],
    c: ['Do not swing your back to lift the bar. Lower the weight instead.', 'A straight bar can strain the wrists. Use an EZ bar if they hurt.', 'Keep your elbows from drifting forward.'],
    q: 'barbell curl proper form',
  },
  altcurl: {
    a: 'Dumbbell curls one arm at a time, turning the palm up as you lift.',
    s: ['Stand with a dumbbell in each hand, arms by your sides, palms facing in.', 'Curl one dumbbell up, turning your palm to face up as it rises.', 'Squeeze at the top, then lower slowly.', 'Repeat with the other arm.'],
    c: ['Keep your upper arm still. Only the forearm moves.', 'Do not swing your body.', 'Lower fully on each rep.'],
    q: 'alternating dumbbell curl',
  },
  latpull: {
    a: 'Lat pulldown on a cable machine. Builds the lats and is a good partner for pull-ups.',
    s: ['Sit with your thighs under the pads and grip the bar a little wider than your shoulders.', 'Lean back slightly and lift your chest.', 'Pull the bar to your upper chest, driving your elbows down and back.', 'Let the bar rise slowly until your arms are straight.'],
    c: ['Do not pull the bar behind your neck.', 'Avoid leaning far back and turning it into a row.', 'Do not let the stack yank your arms up at the top.'],
    q: 'lat pulldown proper form',
  },
  seatrow: {
    a: 'Seated cable row with a close (V) handle. Works the mid back and lats.',
    s: ['Sit with your feet on the platform, knees slightly bent, back straight.', 'Hold the handle with your arms extended.', 'Pull the handle to your belly, squeezing your shoulder blades together.', 'Return slowly until your arms are straight, keeping your back upright.'],
    c: ['Do not round your lower back when reaching forward.', 'Avoid rocking your torso back and forth to move the weight.', 'Keep your shoulders down, not shrugged.'],
    q: 'close grip seated cable row',
  },
  inclcurl: {
    a: 'Biceps curl lying back on an incline bench. The arms hang behind you, which stretches the biceps more.',
    s: ['Set a bench to about 45–60° and sit back with a dumbbell in each hand.', 'Let your arms hang straight down.', 'Curl both dumbbells up without moving your upper arms.', 'Lower slowly to a full stretch.'],
    c: ['Use lighter weights than standing curls. The stretched position is demanding.', 'Stop if you feel pain at the front of the shoulder.', 'Do not let the dumbbells drop at the bottom.'],
    q: 'incline dumbbell curl',
  },
  goodm: {
    a: 'Hip hinge holding a plate at your chest. Trains the hamstrings, glutes and lower back.',
    s: ['Stand with feet hip-width apart, knees soft, and hold a plate against your chest.', 'Push your hips back and lean forward, keeping your back flat.', 'Go down until you feel a stretch in your hamstrings (torso about parallel to the floor or a bit above).', 'Drive your hips forward to stand back up.'],
    c: ['Keep your back flat. Never round it.', 'Start light. This loads the lower back.', 'Only go as low as your hamstring flexibility allows.'],
    q: 'good morning exercise proper form',
  },
  bbrow: {
    a: 'Bent-over barbell row. A big compound move for the whole back.',
    s: ['Hold the bar overhand, slightly wider than your shoulders.', 'Hinge at the hips until your torso is about 45° or lower, back flat, knees soft.', 'Pull the bar to your lower ribs, elbows going back.', 'Lower the bar under control to arm\'s length.'],
    c: ['Keep your back flat throughout. End the set if it starts to round.', 'Do not jerk the weight up with your hips.', 'Brace your core before each rep.'],
    q: 'barbell row proper form',
  },
  machrow: {
    a: 'Single-arm row on a machine. Lets you focus on one side with your chest supported.',
    s: ['Adjust the seat so the handle is at mid-chest height, chest against the pad.', 'Grip the handle with one hand, arm extended.', 'Pull the handle back, elbow close to your side, until your hand reaches your ribs.', 'Return slowly to a full stretch.'],
    c: ['Keep your chest on the pad. Do not twist.', 'Avoid shrugging the shoulder up.', 'Control the return.'],
    q: 'single arm machine row',
  },
  hammer: {
    a: 'One-arm dumbbell curl over a preacher bench with a thumb-up grip. Works the brachialis and forearms.',
    s: ['Sit at a preacher bench with the back of your upper arm flat on the pad.', 'Hold a dumbbell with your thumb pointing up.', 'Curl the dumbbell up, keeping your arm on the pad.', 'Lower slowly until the arm is almost straight.'],
    c: ['Do not snap to a locked elbow at the bottom. It strains the elbow.', 'Use a moderate weight. The pad removes any momentum.', 'Keep your wrist straight.'],
    q: 'single arm preacher hammer curl',
  },
  pullover: {
    a: 'Straight-arm cable pullover (pulldown). Isolates the lats.',
    s: ['Stand facing a high cable holding a straight bar or rope.', 'Hinge slightly at the hips with your arms almost straight overhead.', 'Sweep the handle down in an arc to your thighs, keeping your arms long.', 'Let it return slowly overhead.'],
    c: ['Keep a slight bend in the elbows the whole time.', 'Do not swing your back to move the weight.', 'Keep your ribs down and avoid arching your back.'],
    q: 'cable straight arm pulldown',
  },
  ropecurl: {
    a: 'Biceps curl with a rope on a low cable.',
    s: ['Attach a rope to a low pulley and hold the ends with your palms facing in.', 'Stand tall with your elbows at your sides.', 'Curl the rope up toward your shoulders, pulling the ends apart slightly.', 'Lower slowly until your arms are straight.'],
    c: ['Keep your elbows still at your sides.', 'Do not lean back to lift.', 'Use a controlled tempo.'],
    q: 'cable rope hammer curl',
  },
  spider: {
    a: 'Curl lying chest-down on an incline bench with your arms hanging straight. Strict biceps isolation.',
    s: ['Lie face-down on an incline bench with your chest at the top edge.', 'Let your arms hang straight down holding dumbbells.', 'Curl the weights up without moving your upper arms.', 'Squeeze at the top, then lower slowly.'],
    c: ['Use light-to-moderate weight. There is no momentum to help.', 'Keep your chest on the bench.', 'Avoid jerking out of the bottom.'],
    q: 'spider curl dumbbell',
  },
  facepull: {
    a: 'Pulling a rope toward your face on a high cable. Strengthens the rear shoulders and rotator cuff, and is good for shoulder health.',
    s: ['Set a rope at upper-chest to face height and grip it with your palms facing in.', 'Step back so your arms are straight and stand tall.', 'Pull the rope toward your forehead, separating the ends with your elbows high.', 'Pause, then return slowly.'],
    c: ['Use light weight and good control. This is a shoulder-health move, not a heavy lift.', 'Do not lean back to move the weight.', 'Keep your shoulders down, away from your ears.'],
    q: 'cable face pull proper form',
  },
  tbar: {
    a: 'T-bar row on a landmine or T-bar machine. Heavy rowing for mid-back thickness.',
    s: ['Straddle the bar and hinge at the hips with your back flat and knees soft.', 'Grip the handle close to the plates.', 'Pull the bar toward your chest, squeezing your shoulder blades.', 'Lower slowly to a full stretch.'],
    c: ['Keep your back flat. Stop if it rounds.', 'Do not stand up more and more to cheat the weight up.', 'Brace your core.'],
    q: 't bar row proper form',
  },
  conc: {
    a: 'Seated one-arm curl with your elbow braced on your inner thigh. Strict biceps isolation.',
    s: ['Sit on a bench with your legs apart and a dumbbell in one hand.', 'Rest the back of your upper arm against your inner thigh, arm straight down.', 'Curl the dumbbell toward your shoulder.', 'Squeeze, then lower slowly.'],
    c: ['Keep your upper arm still against your thigh.', 'Do not swing or lean back.', 'Lower fully but do not drop the weight.'],
    q: 'concentration curl',
  },

  /* ---------- PUSH ---------- */
  pike: {
    a: 'Push-up with your hips high in an upside-down V. A bodyweight shoulder press.',
    s: ['Start in a push-up position, then walk your feet in and lift your hips high.', 'Hands shoulder-width apart, head between your arms.', 'Bend your elbows to lower the top of your head toward the floor in front of your hands.', 'Push back up to straight arms.'],
    c: ['Angle your elbows back slightly rather than flaring them straight out.', 'Lower slowly so your head does not hit the floor.', 'Stop if you feel pinching in your neck or shoulder.'],
    q: 'pike push up',
  },
  dips: {
    a: 'Bodyweight dips on parallel bars. Works the chest, triceps and front shoulders.',
    s: ['Support yourself on the bars with straight arms and shoulders down.', 'Lean slightly forward for more chest, or stay upright for more triceps.', 'Lower until your upper arms are about parallel to the floor.', 'Press back up to straight arms.'],
    c: ['Do not go deeper than your shoulders tolerate. Deep dips strain the front of the shoulder.', 'Keep your shoulders down, not shrugged.', 'Reduce or skip these while a shoulder is injured.'],
    q: 'parallel bar dips proper form',
  },
  pushup: {
    a: 'Classic bodyweight push-up for the chest, shoulders and triceps.',
    s: ['Hands slightly wider than your shoulders, body straight from head to heels.', 'Brace your core and squeeze your glutes.', 'Lower your chest to just above the floor, elbows about 45° from your body.', 'Push back up to straight arms.'],
    c: ['Do not let your hips sag or pike up.', 'Avoid flaring your elbows straight out to the sides.', 'Put your hands on a bench if full push-ups are too hard.'],
    q: 'push up proper form',
  },
  inclbb: {
    a: 'Barbell bench press on an incline bench. Emphasises the upper chest.',
    s: ['Set the bench to about 30° and lie back with your eyes under the bar.', 'Grip slightly wider than your shoulders and squeeze your shoulder blades together.', 'Lower the bar to your upper chest under control.', 'Press it back up over your shoulders.'],
    c: ['Use a spotter or safety arms for heavy sets.', 'Keep your shoulder blades pulled back. Do not let your shoulders roll forward.', 'Do not bounce the bar off your chest.'],
    q: 'incline barbell bench press',
  },
  incldb: {
    a: 'Dumbbell press on an incline bench. Works the upper chest with more freedom for the shoulders than a barbell.',
    s: ['Set the bench to about 30° and sit with a dumbbell resting on each knee.', 'Kick the dumbbells up as you lie back, holding them at chest level.', 'Press them up until your arms are straight above your chest.', 'Lower slowly until your elbows are slightly below the bench.'],
    c: ['Keep your elbows about 45–60° from your body, not flared wide.', 'Control the bottom of each rep. Do not over-stretch.', 'At the end, bring the dumbbells to your chest before sitting up.'],
    q: 'incline dumbbell press',
  },
  incfly: {
    a: 'Dumbbell fly on an incline bench. Stretches and isolates the upper chest.',
    s: ['Lie on a 30° bench with dumbbells above your chest, palms facing each other.', 'Keep a slight bend in your elbows.', 'Open your arms wide in an arc until you feel a stretch in your chest.', 'Bring them back together over your chest.'],
    c: ['Use light weights. The stretched position is hard on the shoulders.', 'Do not lower past shoulder level.', 'Keep the elbow bend fixed so it does not turn into a press.'],
    q: 'incline dumbbell fly',
  },
  chest: {
    a: 'Machine chest press (plate-loaded or weight stack).',
    s: ['Adjust the seat so the handles are at mid-chest height.', 'Sit back with your shoulder blades against the pad.', 'Press the handles forward until your arms are nearly straight.', 'Return slowly until you feel a light stretch.'],
    c: ['Do not let your shoulders roll forward off the pad.', 'Avoid locking your elbows hard.', 'Control the return so the weight does not slam.'],
    q: 'machine chest press',
  },
  shpress: {
    a: 'Overhead press with dumbbells, seated or standing. The main shoulder builder.',
    s: ['Sit on a bench with back support, dumbbells at shoulder height, palms facing forward.', 'Brace your core.', 'Press the dumbbells up until your arms are straight overhead.', 'Lower slowly back to shoulder height.'],
    c: ['Do not arch your lower back to push the weight up.', 'Lower only as far as your shoulders feel comfortable.', 'Go lighter if a shoulder is injured or sore.'],
    q: 'dumbbell shoulder press',
  },
  sidereardelt: {
    a: 'Side raises followed by rear-delt raises with dumbbells. Works the side and rear shoulders.',
    s: ['Side raise: stand with dumbbells at your sides and raise them out to shoulder height with a slight elbow bend.', 'Lower slowly.', 'Rear raise: hinge forward with a flat back and raise the dumbbells out to the sides, squeezing your upper back.', 'Lower slowly.'],
    c: ['Use light weight and no swinging.', 'Do not raise above shoulder height.', 'Keep your neck relaxed and do not shrug.'],
    q: 'dumbbell lateral raise and rear delt fly',
  },
  cablefly: {
    a: 'High-to-low cable fly. Targets the lower and middle chest.',
    s: ['Set both pulleys high, take a handle in each hand and step forward.', 'Lean slightly forward with your arms out wide and a slight bend in the elbows.', 'Bring your hands down and together in front of your hips.', 'Return slowly until you feel a stretch in your chest.'],
    c: ['Keep the elbow bend fixed.', 'Do not let the cables pull your arms too far back.', 'Use a staggered stance to stay stable.'],
    q: 'high to low cable fly',
  },
  frontraise: {
    a: 'Raising a cable handle in front of you. Isolates the front shoulder.',
    s: ['Stand facing away from a low cable, handle in one or both hands.', 'Keep your arms straight with a slight elbow bend.', 'Raise the handle in front of you to shoulder height.', 'Lower slowly.'],
    c: ['Do not go above shoulder height.', 'Do not swing your body.', 'Your front shoulders already work hard in presses, so keep the volume moderate.'],
    q: 'cable front raise',
  },
  tricss: {
    a: 'Single-arm cable triceps pushdown, done seated and then standing as a superset.',
    s: ['Use a high cable with a single handle.', 'Pin your elbow at your side and push the handle down until your arm is straight.', 'Return slowly to about 90°.', 'Finish the seated set, then stand up and continue straight away.'],
    c: ['Keep your elbow still. Only the forearm moves.', 'Do not lean over the handle to push.', 'Use a controlled tempo.'],
    q: 'single arm cable tricep pushdown',
  },
  ropepush: {
    a: 'Triceps pushdown with a rope on a high cable.',
    s: ['Grip the rope with your palms facing in, elbows at your sides.', 'Push down until your arms are straight, spreading the rope ends apart.', 'Squeeze your triceps at the bottom.', 'Return slowly to about 90°.'],
    c: ['Keep your elbows pinned to your sides.', 'Avoid leaning your body weight onto the rope.', 'Do not let the weight yank your hands up.'],
    q: 'rope tricep pushdown',
  },
  latrear: {
    a: 'Standing lateral raises supersetted with seated rear-delt flys.',
    s: ['Standing: raise the dumbbells out to the sides to shoulder height with a slight elbow bend, then lower slowly.', 'Sit on the end of a bench and lean your chest toward your thighs.', 'Raise the dumbbells out to the sides, squeezing your upper back.', 'Lower slowly and repeat.'],
    c: ['Use light weights. The shoulder muscles are small.', 'Do not shrug or swing.', 'Keep your back flat in the seated part.'],
    q: 'lateral raise and seated rear delt fly',
  },
  skull: {
    a: 'Lying triceps extension with an EZ bar, lowering the bar toward your forehead.',
    s: ['Lie on a bench holding the EZ bar over your chest with straight arms.', 'Bend only at the elbows to lower the bar toward your forehead or just behind your head.', 'Keep your upper arms still and pointing up.', 'Extend your arms back up.'],
    c: ['Start light. The elbows take a lot of load here.', 'Do not let your elbows flare out wide.', 'Control the bar near your face, and use a spotter for heavy sets.'],
    q: 'ez bar skull crusher',
  },
  sacable: {
    a: 'One-arm cable triceps pushdown.',
    s: ['Use a high cable with a single handle.', 'Pin your elbow at your side.', 'Push down until your arm is straight and squeeze the triceps.', 'Return slowly to about 90°.'],
    c: ['Keep your elbow from drifting forward.', 'Do not lean over the handle.', 'Keep the reps smooth and controlled.'],
    q: 'single arm cable tricep pushdown',
  },
  revtri: {
    a: 'One-arm triceps pushdown with an underhand (palm up) grip.',
    s: ['Hold a single handle on a high cable with your palm facing up.', 'Keep your elbow at your side.', 'Push down until your arm is straight.', 'Return slowly.'],
    c: ['Use less weight than a normal pushdown.', 'Keep your wrist straight.', 'Keep your elbow still.'],
    q: 'reverse grip single arm tricep pushdown',
  },
  barpush: {
    a: 'Triceps pushdown with a straight or angled bar on a high cable.',
    s: ['Grip the bar overhand about shoulder-width apart, elbows at your sides.', 'Push the bar down until your arms are straight.', 'Squeeze the triceps.', 'Let the bar rise slowly to about 90°.'],
    c: ['Keep your elbows pinned so they do not flare.', 'Do not lean your weight over the bar.', 'Control the way up.'],
    q: 'cable bar tricep pushdown',
  },

  /* ---------- LEGS ---------- */
  bwsquat: {
    a: 'Bodyweight squat for basic leg and hip strength.',
    s: ['Stand with feet shoulder-width apart, toes turned slightly out.', 'Push your hips back and bend your knees, keeping your chest up.', 'Squat until your thighs are at least parallel to the floor.', 'Drive through your whole foot to stand up.'],
    c: ['Keep your knees tracking over your toes, not caving in.', 'Keep your heels on the floor.', 'Keep your back neutral.'],
    q: 'bodyweight squat proper form',
  },
  lunge: {
    a: 'Forward lunge for the legs and glutes.',
    s: ['Stand tall and step one foot forward.', 'Lower until both knees are bent to about 90°, back knee just above the floor.', 'Push through your front heel to step back.', 'Alternate legs.'],
    c: ['Keep your front knee over your foot, not caving inward.', 'Keep your torso upright.', 'Take a long enough step that your front heel stays down.'],
    q: 'lunge proper form',
  },
  tib: {
    a: 'Tibialis raises: lifting a weight with the top of your foot. Strengthens the shins, which helps the knees and with shin splints.',
    s: ['Sit on a bench with a kettlebell hooked over the top of your foot (or stand with your back against a wall).', 'Keep your heel down.', 'Pull your toes up toward your shin as far as you can.', 'Lower slowly.'],
    c: ['Start light. The shin muscle is small.', 'Use a slow, full range of motion.', 'Stop if you feel sharp pain along the shin.'],
    q: 'tibialis raise kettlebell',
  },
  kbhack: {
    a: 'Squat holding a kettlebell behind your legs. Focuses on the quads.',
    s: ['Stand with your feet hip-width apart, holding a kettlebell behind your legs with both hands.', 'Keep your chest up.', 'Squat down, letting your knees travel forward over your toes.', 'Stand back up.'],
    c: ['Keep your back straight.', 'Only go as deep as your knees feel comfortable.', 'Use controlled reps.'],
    q: 'kettlebell hack squat',
  },
  bss: {
    a: 'Split squat with your back foot raised on a bench. Builds each leg on its own and improves balance.',
    s: ['Stand about a stride in front of a bench and rest the top of your back foot on it.', 'Hold dumbbells at your sides.', 'Lower straight down until your front thigh is about parallel to the floor.', 'Push through your front heel to stand.'],
    c: ['Find a stance where your front heel stays down.', 'Keep your front knee tracking over your foot.', 'Go slowly at first while you find your balance.'],
    q: 'bulgarian split squat',
  },
  hack: {
    a: 'Machine hack squat. Heavy quad work with your back supported.',
    s: ['Stand on the platform with your back and shoulders against the pads, feet shoulder-width apart.', 'Release the safety handles.', 'Lower until your thighs are about parallel to the platform.', 'Press through your feet to stand, without locking your knees hard.'],
    c: ['Keep your back flat on the pad.', 'Do not let your knees cave in.', 'Re-engage the safety handles before stepping off.'],
    q: 'machine hack squat',
  },
  hamcurl: {
    a: 'Seated hamstring curl machine.',
    s: ['Adjust the machine so your knee lines up with the pivot and the pad sits just above your heels.', 'Lower the thigh pad to lock your legs in.', 'Curl your heels down and back as far as you can.', 'Return slowly.'],
    c: ['Do not lift your hips off the seat.', 'Control the return so the stack does not slam.', 'Hamstrings cramp easily, so warm up first.'],
    q: 'seated leg curl machine',
  },
  calf: {
    a: 'Standing calf raise on a machine.',
    s: ['Stand with the balls of your feet on the block and your shoulders under the pads.', 'Lower your heels for a full stretch.', 'Rise up onto your toes as high as you can.', 'Pause, then lower slowly.'],
    c: ['Use the full range. Do not bounce at the bottom.', 'Keep your knees straight but not locked.', 'Move slowly to protect your Achilles tendon.'],
    q: 'standing calf raise machine',
  },
  squat: {
    a: 'Barbell back squat. The main lower-body strength lift.',
    s: ['Rest the bar on your upper back, feet shoulder-width apart, toes slightly out.', 'Brace your core and lift the bar off the rack.', 'Push your hips back and knees out, and squat to at least parallel.', 'Drive up through your whole foot.'],
    c: ['Use a rack with safety bars set just below your lowest point.', 'Keep your back neutral. Do not let it round at the bottom.', 'Keep your knees over your toes, not caving in.'],
    q: 'barbell back squat proper form',
  },
  legext: {
    a: 'Leg extension machine. Isolates the quads.',
    s: ['Adjust the back pad so your knees line up with the machine pivot.', 'Set the ankle pad just above your feet.', 'Straighten your legs fully and squeeze the quads.', 'Lower slowly.'],
    c: ['Avoid very heavy weight if your knees are sensitive.', 'Do not kick the weight up with momentum.', 'Control the lowering.'],
    q: 'leg extension machine proper form',
  },
  lyingcurl: {
    a: 'Lying (horizontal) hamstring curl machine.',
    s: ['Lie face-down with the pad just above your heels and your knees just off the bench edge.', 'Hold the handles.', 'Curl your heels toward your glutes.', 'Lower slowly.'],
    c: ['Keep your hips pressed into the bench.', 'Do not jerk the weight.', 'Warm up first. Hamstrings cramp easily.'],
    q: 'lying leg curl machine',
  },
  abd: {
    a: 'Hip abductor machine: pushing your legs apart. Works the outer hips (glute medius).',
    s: ['Sit with the pads on the outside of your knees.', 'Sit tall and hold the handles.', 'Push your legs apart as far as is comfortable.', 'Return slowly.'],
    c: ['Use controlled reps without bouncing.', 'Do not let the stack slam.', 'A moderate weight is enough.'],
    q: 'hip abductor machine',
  },
  add: {
    a: 'Hip adductor machine: squeezing your legs together. Works the inner thighs.',
    s: ['Sit with the pads on the inside of your knees.', 'Start with your legs open to a comfortable stretch.', 'Squeeze your legs together.', 'Return slowly.'],
    c: ['Do not start too wide. Groin strains are common.', 'Use a controlled tempo.', 'Warm up first.'],
    q: 'hip adductor machine',
  },

  /* ---------- CORE ---------- */
  crunch: {
    a: 'Lying crunch for the abs.',
    s: ['Lie on your back with your knees bent and feet flat.', 'Place your hands lightly by your head or across your chest.', 'Curl your shoulders off the floor by tightening your abs.', 'Lower slowly.'],
    c: ['Do not pull on your neck with your hands.', 'Keep the movement small and controlled.', 'Breathe out as you curl up.'],
    q: 'crunch proper form',
  },
  bicycle: {
    a: 'Alternating elbow-to-knee crunch with a pedalling motion. Works the abs and obliques.',
    s: ['Lie on your back with your hands by your head and your legs raised, knees bent.', 'Bring one knee in while turning the opposite elbow toward it.', 'Straighten that leg as you switch sides.', 'Keep alternating in a slow pedalling motion.'],
    c: ['Do not yank on your neck.', 'Go slowly. Speed makes it less effective.', 'Keep your lower back pressed to the floor.'],
    q: 'bicycle crunch',
  },
  legraise: {
    a: 'Lying leg raises for the lower abs.',
    s: ['Lie on your back with your legs straight and your hands under your hips or by your sides.', 'Keep your lower back pressed into the floor.', 'Raise your legs to vertical.', 'Lower slowly, stopping just above the floor.'],
    c: ['If your lower back lifts off the floor, bend your knees or shorten the range.', 'Do not swing your legs.', 'Breathe steadily.'],
    q: 'lying leg raise',
  },
  flutter: {
    a: 'Small, alternating up-and-down leg kicks while lying on your back.',
    s: ['Lie on your back with your hands under your hips.', 'Lift both legs a little off the floor.', 'Kick them up and down alternately in small movements.', 'Keep going for the set time or reps.'],
    c: ['Keep your lower back pressed down.', 'Raise your legs higher if your back starts to arch.', 'Keep your neck relaxed.'],
    q: 'flutter kicks',
  },
  heeltoe: {
    a: 'Heel touches: side-to-side reaches while lying with your knees bent. Works the obliques.',
    s: ['Lie on your back with your knees bent, feet flat and shoulders slightly lifted.', 'Bend sideways to reach your right hand toward your right heel.', 'Return to the centre, then reach to the left.', 'Keep alternating.'],
    c: ['Keep your shoulders lifted for the whole set.', 'Move side to side, not forward.', 'Keep your neck relaxed.'],
    q: 'heel touches ab exercise',
  },
  kneechest: {
    a: 'Lying knee tucks: pulling both knees to your chest and extending them again. Works the lower abs.',
    s: ['Lie back or lean back on your hands with your legs extended slightly off the floor.', 'Pull both knees in toward your chest.', 'Extend your legs back out without touching the floor.', 'Repeat smoothly.'],
    c: ['Keep your lower back from arching.', 'Control the extension.', 'Rest your feet on the floor if your back hurts.'],
    q: 'lying knee tucks',
  },
  russian: {
    a: 'Seated twists holding a weight. Works the obliques and rotation strength.',
    s: ['Sit with your knees bent and lean back slightly, back straight.', 'Hold a plate at your chest.', 'Rotate your torso to one side, bringing the plate beside your hip.', 'Rotate to the other side.'],
    c: ['Rotate from your torso, not just your arms.', 'Keep your back straight. Do not round it.', 'Keep your feet on the floor if your lower back is sensitive.'],
    q: 'russian twist with plate',
  },
  plank: {
    a: 'Holding a straight body position on your forearms and toes. Builds core endurance.',
    s: ['Place your forearms on the floor with your elbows under your shoulders.', 'Straighten your legs and come up onto your toes.', 'Brace your abs and glutes so your body forms a straight line.', 'Hold for the set time.'],
    c: ['Do not let your hips sag or rise.', 'Breathe normally.', 'Stop when your form breaks.'],
    q: 'plank proper form',
  },

  /* ---------- CARDIO ---------- */
  jog: {
    a: 'Easy-to-moderate running for heart and lung fitness.',
    s: ['Warm up with 5 minutes of brisk walking.', 'Run at a pace where you can still talk in short sentences.', 'Land softly under your hips with short, quick steps.', 'Cool down with walking and light stretching.'],
    c: ['Increase your distance gradually, by about 10% a week.', 'Wear supportive running shoes.', 'Stop if you feel chest pain or dizziness.'],
    q: 'jogging technique for beginners',
  },
  rope: {
    a: 'Skipping rope for cardio, coordination and calf strength.',
    s: ['Hold the handles at hip height with your elbows close to your sides.', 'Turn the rope with your wrists, not your arms.', 'Jump just high enough to clear the rope, landing on the balls of your feet.', 'Keep a steady rhythm.'],
    c: ['Use a rope of the right length for your height.', 'Jump on a forgiving surface rather than concrete if you can.', 'Build up time slowly to protect your calves and shins.'],
    q: 'how to jump rope',
  },
  highjump: {
    a: 'Explosive vertical jumps (such as tuck jumps) for power.',
    s: ['Stand with your feet hip-width apart.', 'Dip quickly into a quarter squat, swinging your arms back.', 'Jump as high as you can, driving your arms up (pull your knees up for tuck jumps).', 'Land softly with bent knees, then reset.'],
    c: ['Land softly with your hips back and knees over your toes.', 'Do fewer, high-quality reps, and stop when your jump height drops.', 'Use a non-slip surface.'],
    q: 'tuck jumps proper form',
  },
};
