/**
 * AUTISMATE – AI Integration Layer (Backend-Ready + Clearly Labelled Offline Demo)
 *
 * SECURITY & ARCHITECTURE NOTE:
 * Never place real LLM API keys in frontend JavaScript.
 * In production, configure `backendEndpoint` to point to your secure server route
 * (e.g., POST /api/ai/companion and POST /api/ai/caregiver) which holds the API key
 * server-side and enforces authentication & safety filters.
 * When no backend server is connected, AUTISMATE uses a transparent, deterministic
 * local demo engine clearly labelled as "Offline Demo Mode".
 */

window.AutismateAI = (function () {
  const config = {
    backendEndpoint: null, // Example in production: '/api/ai'
    isDemoMode: true
  };

  function getStatusLabel() {
    return config.backendEndpoint && !config.isDemoMode
      ? 'Connected to Secure AI Backend'
      : 'Offline Demo Assistant (Safe Sample Responses — Ready for Backend API)';
  }

  /**
   * Optional hook to connect a secure backend proxy endpoint later.
   */
  function configureBackend(endpointUrl) {
    config.backendEndpoint = endpointUrl;
    config.isDemoMode = !endpointUrl;
  }

  /**
   * Individual AI Companion: "My AI Friend"
   * Rules: Simple & supportive, short, non-judgmental, never forces explanation,
   * offers choices instead of commands, never diagnoses or replaces caregivers/therapists.
   */
  async function generateCompanionReply({ userText, emotion, ageGroup }) {
    if (config.backendEndpoint) {
      try {
        const res = await fetch(`${config.backendEndpoint}/companion`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userText, emotion, ageGroup })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) return data;
        }
      } catch (err) {
        // Gracefully fall back to offline demo responses
      }
    }

    const lower = (userText || '').toLowerCase();
    const isChild = ageGroup === 'child';
    const isAdult = ageGroup === 'adult';
    let reply = '';
    let choices = [];

    if (lower.includes('overwhelmed') || lower.includes('too loud') || lower.includes('too much')) {
      reply = isChild
        ? 'That sounds like a lot right now. You are safe here. You do not have to talk if you do not want to.'
        : 'It makes sense to feel overloaded when there is too much happening at once. You can pause here at your own pace.';
      choices = ['Open Breathing Exercise', 'Go to Quiet Time', 'Tell my Parent/Caregiver I need a break'];
    } else if (lower.includes('quiet') || lower.includes('break') || lower.includes('alone')) {
      reply = isChild
        ? 'Wanting quiet time is completely okay! Would you like to visit your Calm Space or listen to soft rain?'
        : 'Needing quiet space is a healthy boundary. Would you like to open Quiet Time or try a calming sound?';
      choices = ['Open Quiet Time', 'Play Calming Sounds', 'Share "I need quiet time"'];
    } else if (lower.includes('sad') || lower.includes('cry') || lower.includes('lonely')) {
      reply = isChild
        ? 'I am glad you told me. Feeling sad without knowing why happens sometimes, and it is okay. Would you like a gentle story or a calm break?'
        : 'Thank you for sharing that. Feelings do not always have one clear reason, and that is okay. What feels most helpful right now?';
      choices = ['Try Colour Therapy', 'Talk more here', 'Share this with someone I trust'];
    } else if (lower.includes('anxious') || lower.includes('scared') || lower.includes('worried') || lower.includes('nervous')) {
      reply = isChild
        ? 'Feeling worried can feel heavy in your tummy. We can take three slow breaths together, or look at a safe picture.'
        : 'Anxiety can feel uncomfortable, and you do not have to rush through it. Would you like a paced breathing exercise or a grounding break?';
      choices = ['Open Breathing Exercise', 'Open Nature Break', 'Ask Parent/Caregiver for comfort'];
    } else if (lower.includes('parent') || lower.includes('caregiver') || lower.includes('tell someone')) {
      reply = 'I can help you put this into a short, clear message. For example: "I am having a hard moment and would like some gentle support." Would you like to review or edit a message before sharing?';
      choices = ['Prepare a message to share', 'Keep this private for now'];
    } else if (lower.includes('angry') || lower.includes('frustrated') || lower.includes('mad')) {
      reply = isAdult
        ? 'Frustration is a valid signal that something feels draining or unclear. Would stepping into a low-stimulation space or naming one small next step help?'
        : 'Feeling frustrated is okay. Your feelings make sense. Would you like to squeeze a pillow, take slow breaths, or just rest here?';
      choices = ['Open Breathing Exercise', 'Open Calm Space', 'Keep chatting'];
    } else if (emotion === 'Happy' || emotion === 'Excited' || emotion === 'Calm') {
      reply = isChild
        ? `It is wonderful that you feel ${emotion.toLowerCase()}! Would you like to share this happy moment or check your routine?`
        : `Thank you for checking in while feeling ${emotion.toLowerCase()}. Would you like to save this feeling or share a quick update?`;
      choices = ['Share my good mood', 'Save to my journal'];
    } else {
      reply = isChild
        ? 'Thank you for telling me. You never have to explain everything. Would you like to rest in Calm Space, draw/pick a colour, or tell someone you trust?'
        : 'Thank you for expressing how you feel. There is no pressure to say more than you want to. What option feels best right now?';
      choices = ['Try a Calming Activity', 'Help me tell my Parent/Caregiver', 'Continue chatting'];
    }

    return {
      reply,
      choices,
      demoNotice: true,
      helperDraft: `Feeling: ${emotion || 'Checking in'} — "${userText || 'I want to share how I am feeling right now.'}"`
    };
  }

  /**
   * Caregiver Assistant: "AI Care Assistant"
   * Rules: Practical, empowering, never diagnoses, never recommends medication,
   * never blames parents, reminds caregivers this is general support only.
   */
  async function generateCaregiverReply({ question, supportingTarget, sharedMood, routineCount }) {
    if (config.backendEndpoint) {
      try {
        const res = await fetch(`${config.backendEndpoint}/caregiver`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, supportingTarget, sharedMood, routineCount })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) return data;
        }
      } catch (err) {
        // Fallback to offline demo mode
      }
    }

    const q = (question || '').toLowerCase();
    const person = supportingTarget || 'your loved one';
    let reply = '';

    if (q.includes('overwhelmed')) {
      reply =
        `Here are gentle, practical steps when ${person} feels overwhelmed:\n` +
        `1. Lower sensory input first: dim bright lights, reduce background noise, and pause extra questions.\n` +
        `2. Offer simple visual or yes/no choices (for example: "Quiet Time" or "Water") instead of long explanations.\n` +
        `3. Suggest Calm Space (Breathing Exercise or Nature Break) without forcing it.\n` +
        `4. Give unhurried recovery time before returning to tasks.`;
    } else if (q.includes('communication')) {
      reply =
        `Ways to make everyday communication easier for ${person}:\n` +
        `• Use the Easy Communication picture cards alongside spoken words so there is less pressure to speak aloud.\n` +
        `• Allow extra processing time (5–10 seconds) after asking a question.\n` +
        `• Add custom cards in the Communication module for favorite foods, comfort items, or personal phrases.`;
    } else if (q.includes('change in routine') || q.includes('routine')) {
      reply =
        `Preparing ${person} for a routine change:\n` +
        `1. Update the schedule in Daily Routine Management early — AUTISMATE shows a gentle "Your routine has changed" notice.\n` +
        `2. Explain what stays the same, not just what is changing.\n` +
        `3. Pair the new activity with a familiar Social Story (such as "Visiting a New Place") or a short break afterward.`;
    } else if (q.includes('sensory')) {
      reply =
        `Sensory-friendly activity ideas:\n` +
        `• Low-stimulation Colour Therapy (Soft Blue or Warm Cream) with dimmed brightness.\n` +
        `• Listening to soft Rain or Forest sounds at low volume.\n` +
        `• Predictable tactile or creative activities (sorting, drawing, building blocks, or quiet walks).\n` +
        `• Always keep an easy exit option if a sound or texture becomes uncomfortable.`;
    } else if (q.includes('independence')) {
      reply =
        `Encouraging independence respectfully:\n` +
        `• Break routines into clear, single-step visual cards with checkmarks.\n` +
        `• Let ${person} choose their own Colour Therapy theme and Sensory Preferences.\n` +
        `• Respect privacy in My Feelings so they feel safe choosing when and what to share with you.`;
    } else if (q.includes('emotion') || q.includes('express') || q.includes('feelings')) {
      reply =
        `Supporting emotional expression:\n` +
        `• Validate any shared emotion card without rushing to fix it (e.g., "Thank you for telling me you feel tired").\n` +
        `• Use the Shared Feelings reply box to send short, reassuring messages.\n` +
        `• Remember that private My AI Friend chats stay private unless ${person} chooses to share them.`;
    } else {
      reply =
        `Practical support ideas for ${person}:\n` +
        `• Check today's Shared Feelings and Routine progress (${routineCount || 0} activities scheduled today).\n` +
        `• Keep instructions short, predictable, and visual.\n` +
        `• Use Social Stories ahead of new outings and offer Calm Space breaks before stress builds up.`;
    }

    return {
      reply:
        reply +
        '\n\nNote: This Offline Demo Assistant offers general everyday support ideas only and does not provide medical diagnosis, medication advice, or professional therapy.',
      demoNotice: true
    };
  }

  return {
    getStatusLabel,
    configureBackend,
    generateCompanionReply,
    generateCaregiverReply
  };
})();
