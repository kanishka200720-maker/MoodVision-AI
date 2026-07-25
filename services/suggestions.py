import random

WELLNESS_DATA = {
    'Neutral': {
        'quotes': [
            "A calm mind brings inner strength and self-confidence.",
            "Peace is its own reward."
        ],
        'suggestions': [
            "You are in a balanced state. A great time to focus on productive tasks.",
            "Maintain your equilibrium by staying hydrated and taking short walks."
        ],
        'emoji': '😐'
    },
    'Happiness': {
        'quotes': [
            "Happiness is not something ready made. It comes from your own actions.",
            "Keep smiling, because life is a beautiful thing and there's so much to smile about."
        ],
        'suggestions': [
            "Share your positive energy with someone today!",
            "Take a moment to practice gratitude and write down what made you happy."
        ],
        'emoji': '😊'
    },
    'Surprise': {
        'quotes': [
            "The secret to humor is surprise.",
            "Expect nothing. Live frugally on surprise."
        ],
        'suggestions': [
            "Embrace the unexpected! Life is full of small wonders.",
            "Take a deep breath and process the new information calmly."
        ],
        'emoji': '😲'
    },
    'Sadness': {
        'quotes': [
            "Every human walks around with a certain kind of sadness. They may not wear it on their sleeves, but it's there if you look deep.",
            "Tears are words the heart can't express."
        ],
        'suggestions': [
            "It's okay to feel sad. Try listening to some uplifting music.",
            "Reach out to a friend or go for a gentle walk outside in the fresh air.",
            "Happy Activity Suggestion: Watch your favorite comedy movie or try baking something sweet."
        ],
        'emoji': '😢'
    },
    'Anger': {
        'quotes': [
            "For every minute you remain angry, you give up sixty seconds of peace of mind.",
            "Speak when you are angry and you will make the best speech you will ever regret."
        ],
        'suggestions': [
            "Take 5 deep breaths: Inhale for 4 seconds, hold for 4, exhale for 6.",
            "Step away from the situation for a few minutes to clear your head.",
            "Breathing Exercise: Try the 4-7-8 breathing technique to reduce stress."
        ],
        'emoji': '😠'
    },
    'Disgust': {
        'quotes': [
            "Disgust is the appropriate response to most of what goes on.",
            "Focus on the beautiful, ignore the ugly."
        ],
        'suggestions': [
            "Acknowledge your feelings, but try to shift your focus to something pleasant.",
            "Engage your senses with something comforting, like a warm cup of tea or a favorite scent."
        ],
        'emoji': '🤢'
    },
    'Fear': {
        'quotes': [
            "I learned that courage was not the absence of fear, but the triumph over it.",
            "Do one thing every day that scares you."
        ],
        'suggestions': [
            "Ground yourself: Name 3 things you can see, 2 things you can touch, and 1 thing you can hear.",
            "Remember that you are safe in this present moment. Take slow, deep breaths."
        ],
        'emoji': '😨'
    },
    'Contempt': {
        'quotes': [
            "Contempt is the weapon of the weak.",
            "Try to understand before you judge."
        ],
        'suggestions': [
            "Try to practice empathy today. Everyone is fighting a battle you know nothing about.",
            "Reflect on what triggered this feeling and see if it can be reframed."
        ],
        'emoji': '😒'
    }
}

def get_wellness_suggestion(emotion):
    """
    Returns a dictionary containing a quote, suggestion, and emoji for the given emotion.
    """
    data = WELLNESS_DATA.get(emotion, WELLNESS_DATA['Neutral'])
    return {
        "quote": random.choice(data['quotes']),
        "suggestion": random.choice(data['suggestions']),
        "emoji": data['emoji']
    }
