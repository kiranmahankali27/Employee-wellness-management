from app import db
from app.models import WellnessChallenge, WellnessEvent, WellnessProgram


def seed_data() -> None:
    if WellnessProgram.query.first():
        return

    db.session.add_all([
        WellnessProgram(
            title='Mindful Mornings',
            category='Mental Health',
            description='15-minute guided meditation sessions before work.',
            level='Beginner'
        ),
        WellnessProgram(
            title='Desk Athlete Circuit',
            category='Fitness',
            description='Low-impact office workouts designed for all teams.',
            level='Intermediate'
        ),
        WellnessProgram(
            title='Nutrition Reset Lab',
            category='Nutrition',
            description='Weekly meal planning and healthy cooking guide.',
            level='Beginner'
        ),
        WellnessProgram(
            title='Stress Strategy Workshop',
            category='Stress Management',
            description='Hands-on workshop to identify and control stress triggers.',
            level='Advanced'
        )
    ])

    db.session.add_all([
        WellnessChallenge(title='10k Steps Sprint', reward='Gift Card', progress=30),
        WellnessChallenge(title='Hydration Hero', reward='Wellness Points', progress=65),
        WellnessChallenge(title='Healthy Lunch Streak', reward='Team Lunch Voucher', progress=50)
    ])

    db.session.add_all([
        WellnessEvent(title='Mental Health Q&A Webinar', mode='Online', date='2026-06-20'),
        WellnessEvent(title='Yoga for Office Workers', mode='In-Person', date='2026-06-22'),
        WellnessEvent(title='Nutrition Myths Debunked', mode='Online', date='2026-06-25')
    ])

    db.session.commit()
