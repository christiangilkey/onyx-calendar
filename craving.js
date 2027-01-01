// The craving breaker (1.153.0): for the moment a craving hits, whatever it is for. No choosing: it opens
// straight on a 10-minute timer with a slow breath, a way to see the craving for what it is, a few things to
// do right now, and what each way plays out. app.js (openCraving) draws it; cravings.js on the PC keeps the
// log (beaten, or given in to, and what set it off).
//
// Two sources, in Onyx's own words:
// - Allen Carr's Easyway: the craving is withdrawal from the last dose, not a need, and nothing is being
//   given up; willpower and "just one" keep the trap going; see the craving as the trap losing its grip.
// - The research on cravings: they rise, peak and fall like a wave and pass on their own (urge surfing);
//   moving, a vivid picture held in mind, slow breathing, a changed place and an if-then plan all cut them;
//   a slip handled kindly, as information, keeps a quit going (the abstinence violation effect).
(function () {
  'use strict';

  /** See it for what it is: one shows each time (Allen Carr's ideas, in Onyx's words). */
  const REFRAMES = [
    'This feeling is the last dose wearing off, nothing more. The habit made the itch it promises to scratch. People who never started don\'t feel it at all.',
    'You are not giving anything up. There is no real pleasure on the other side of this, only the end of a discomfort the habit itself made.',
    'Every craving you let pass is the habit starving. This is what it feels like when it loses its grip: a good sign, not a bad one.',
    'Willpower treats this as a sacrifice, and sacrifices feel endless. You aren\'t sacrificing anything. You are getting out of a trap.',
    '"Just one" is how the trap resets. One feeds the craving back to full size. None lets it shrink for good.',
    'The craving says it will help you relax, focus or cope. Look at it straight: when did it ever leave you calmer an hour later?',
    'This is a feeling in your body, and feelings pass. It has no power to make you move your hands. Notice it, name it, and let it be there.',
    'You don\'t have to win against this forever. Only for the next ten minutes. Then decide again, if you still want to.',
    'A craving is loudest just before it fades. If it feels strongest right now, you are near the top of the wave.',
    'Think of someone who never had this habit. They are not missing anything. That is exactly where you are heading.',
  ];

  /** Do one now: [what, why]. */
  const ACTIONS = [
    ['Stand up and move for 5 minutes: squats, stairs, a fast walk.', 'Short bursts of exercise cut cravings within minutes.'],
    ['Leave the room you are in.', 'Places and things set cravings off. A new place takes the cue away.'],
    ['Picture somewhere you love in full detail: colours, sounds, smells.', 'A craving runs on mental pictures. Filling your mind\'s eye with another one crowds it out.'],
    ['Play a quick puzzle game for 3 minutes.', 'In studies, a few minutes of Tetris lowered cravings by about a fifth.'],
    ['Cold water on your face or hands for 30 seconds.', 'A fast way to bring your body down a gear.'],
    ['Drink a full glass of water, slowly.', 'Gives your hands and mouth something to do while the wave passes.'],
    ['Text someone: "Having a craving. Talk me through it?"', 'Saying it out loud takes away a lot of its pull.'],
    ['Do the next small thing on today\'s plan.', 'Boredom feeds cravings. A small task gives your mind somewhere else to be.'],
  ];

  /** Play it forward. */
  const FORWARD = {
    give: 'Give in: a few minutes of relief from an itch the habit made, then the same itch again, a little stronger, and the loop gets deeper.',
    ride: 'Ride it out: in a few minutes it is gone, the next one is weaker, and you keep the part of today that it wanted.',
  };

  /** What can set one off: hungry, angry, lonely, tired (HALT), and a few more. */
  const TRIGGERS = ['Hungry', 'Angry', 'Lonely', 'Tired', 'Bored', 'Stressed', 'A place or a person', 'After a meal or a drink'];

  /** If-then plans offered on the last screen, to start from. */
  const PLANS = [
    'If I feel a craving when I\'m bored, then I stand up and walk for 5 minutes.',
    'If I feel a craving after a meal, then I drink a glass of water and go outside.',
    'If I feel a craving when I\'m stressed, then I open this and breathe for 2 minutes.',
  ];

  /** After a slip: the kind, true word. */
  const SLIP = 'Logged, without shame. A slip is information, not proof you can\'t do it. People who quit for good treat a slip as something to learn from, and the ones who decide "I\'ve blown it" are the ones who go back.';

  const SOURCES = [
    'Carr, A. (1985). The Easy Way to Stop Smoking. The Easyway method, applied since to alcohol, sugar, gambling and more.',
    'Bowen & Marlatt (2009). Surfing the urge: brief mindfulness-based intervention for college student smokers. Psychology of Addictive Behaviors.',
    'Taylor, Ussher & Faulkner (2007). The acute effects of exercise on cigarette cravings: a systematic review. Addiction.',
    'Kavanagh, Andrade & May (2005). Imaginary relish and exquisite torture: the elaborated intrusion theory of desire. Psychological Review.',
    'Skorka-Brown, Andrade, Whalley & May (2015). Playing Tetris decreases drug and other cravings in real world settings. Addictive Behaviors.',
    'Gollwitzer & Sheeran (2006). Implementation intentions and goal achievement: a meta-analysis.',
    'Marlatt & Gordon (1985). Relapse Prevention. The abstinence violation effect.',
    'Balban et al. (2023). Brief structured respiration practices enhance mood and reduce physiological arousal. Cell Reports Medicine.',
  ];

  window.OnyxCraving = { REFRAMES, ACTIONS, FORWARD, TRIGGERS, PLANS, SLIP, SOURCES, MINUTES: 10 };
})();
