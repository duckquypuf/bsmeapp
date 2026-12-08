from flask import Flask, render_template, request, abort #type: ignore

schools = [
    {'name': 'St. Christophers School', 'points': 20, 'position': 1},
    {'name': 'British School Bahrain', 'points': 17, 'position': 2},
    {'name': 'Bahrain Bayan School', 'points': 15, 'position': 3},
    {'name': 'Ibn Khuldoon National School', 'points': 14, 'position': 4},
    {'name': 'Riffa Views International School', 'points': 11, 'position': 5},
    {'name': 'Nadeen School', 'points': 9, 'position': 6},
    {'name': 'Abdulrahman Kanoo International School', 'points': 6, 'position': 7},
]

events = {"football":[
    {'school': 'St. Christophers School', 'gf': 19, 'ga': 8, 'wins': 6, 'draws': 2, 'losses': 1, 'points': 20, 'position': 1},
    {'school': 'British School Bahrain', 'gf': 18, 'ga': 7, 'wins': 5, 'draws': 2, 'losses': 1, 'points': 17, 'position': 2},
    {'school': 'Bahrain Bayan School', 'gf': 13, 'ga': 11, 'wins': 4, 'draws': 1, 'losses': 3, 'points': 13, 'position': 3},
    {'school': 'Ibn Khuldoon National School', 'gf': 11, 'ga': 12, 'wins': 3, 'draws': 2, 'losses': 3, 'points': 11, 'position': 4},
    {'school': 'Riffa Views International School', 'gf': 9, 'ga': 13, 'wins': 2, 'draws': 2, 'losses': 4, 'points': 8, 'position': 5},
    {'school': 'Nadeen School', 'gf': 7, 'ga': 15, 'wins': 1, 'draws': 3, 'losses': 4, 'points': 6, 'position': 6},
    {'school': 'Abdulrahman Kanoo International School', 'gf': 5, 'ga': 18, 'wins': 1, 'draws': 1, 'losses': 6, 'points': 4, 'position': 7},
],
}

event_times = {
   1030:["football", "hockey"]
}

# School: list of players
# structure can be changed
players = [
   {
      'school':'St. Christophers School',
      'name':'someone',
      'sports':[
            {'sport':'football','goals':2},
      ],
   },
]

# Extra school stats for the Lichess-style hover card & full school profile page
extra_school_stats = {
    'St. Christophers School': {
        'sports_breakdown': [
            {'sport': 'Football', 'position': 1, 'wins': 6, 'draws': 2, 'losses': 1, 'points': 20},
            {'sport': 'Hockey', 'position': 1, 'wins': 5, 'draws': 0, 'losses': 1, 'points': 15},
            {'sport': 'Basketball', 'position': 2, 'wins': 4, 'draws': 0, 'losses': 2, 'points': 12},
            {'sport': 'Swimming', 'position': 1, 'wins': 3, 'draws': 0, 'losses': 0, 'points': 9},
        ],
        'recent_matches': [
            {'sport': 'Football', 'opponent': 'vs British School Bahrain', 'score': '3 - 1', 'result': 'Win'},
            {'sport': 'Hockey', 'opponent': 'vs Bahrain Bayan School', 'score': '2 - 0', 'result': 'Win'},
            {'sport': 'Basketball', 'opponent': 'vs Ibn Khuldoon', 'score': '42 - 45', 'result': 'Loss'},
        ]
    },
    'British School Bahrain': {
        'sports_breakdown': [
            {'sport': 'Football', 'position': 2, 'wins': 5, 'draws': 2, 'losses': 1, 'points': 17},
            {'sport': 'Hockey', 'position': 2, 'wins': 4, 'draws': 1, 'losses': 1, 'points': 13},
            {'sport': 'Basketball', 'position': 1, 'wins': 5, 'draws': 0, 'losses': 1, 'points': 15},
        ],
        'recent_matches': [
            {'sport': 'Football', 'opponent': 'vs St. Christophers School', 'score': '1 - 3', 'result': 'Loss'},
            {'sport': 'Basketball', 'opponent': 'vs Nadeen School', 'score': '54 - 38', 'result': 'Win'},
        ]
    },
}

def build_school_profiles():
    football_map = {item['school']: item for item in events['football']}
    profiles = {}

    for s in schools:
        name = s['name']
        fb = football_map.get(name, {'wins': 0, 'draws': 0, 'losses': 0, 'gf': 0, 'ga': 0, 'points': 0, 'position': '-'})
        extra = extra_school_stats.get(name)

        if extra:
            breakdown = extra['sports_breakdown']
            recent = extra['recent_matches']
        else:
            breakdown = [
                {
                    'sport': 'Football',
                    'position': fb['position'],
                    'wins': fb['wins'],
                    'draws': fb['draws'],
                    'losses': fb['losses'],
                    'points': fb['points']
                }
            ]
            recent = [
                {'sport': 'Football', 'opponent': 'League Fixture', 'score': f"{fb['gf']} GF / {fb['ga']} GA", 'result': 'Played'}
            ]

        total_wins = sum(item['wins'] for item in breakdown)
        total_games = sum(item['wins'] + item['draws'] + item['losses'] for item in breakdown)
        win_rate = round((total_wins / total_games) * 100) if total_games > 0 else 0

        profiles[name] = {
            'name': name,
            'position': s['position'],
            'points': s['points'],
            'total_wins': total_wins,
            'total_games': total_games,
            'win_rate': win_rate,
            'football_record': f"{fb['wins']}W - {fb['draws']}D - {fb['losses']}L",
            'goal_diff': fb['gf'] - fb['ga'],
            'sports_breakdown': breakdown,
            'recent_matches': recent,
            'url': f"/school/{name}"
        }
    return profiles

app = Flask(__name__)

@app.route('/', methods=['GET','POST'])
def home():
    return render_template(
        'index.html',
        schools=schools,
        football_standings=events["football"],
        school_profiles=build_school_profiles(),
        active_page='overall',
    )

@app.route('/football')
def football():
    return render_template(
        'index.html',
        schools=schools,
        football_standings=events["football"],
        school_profiles=build_school_profiles(),
        active_page='football',
    )

@app.route('/schedule')
def schedule():
    return render_template(
        'index.html',
        schools=schools,
        football_standings=events["football"],
        school_profiles=build_school_profiles(),
        active_page='schedule',
    )

@app.route('/school/<path:school_name>')
def school_detail(school_name):
    profiles = build_school_profiles()
    school = profiles.get(school_name)
    if not school:
        abort(404)
    return render_template('school.html', school=school)

@app.route('/player', methods=['POST'])
def player_view():
  player_name = request.form.get('player_name')

  # TODO: use ACTUAL DATA
  activities = [
      {'sport': 'Football', 'wins': 3, 'losses': 1, 'draws': 0, 'points': 9},
      {'sport': 'Swimming', 'wins': 2, 'losses': 0, 'draws': 1, 'points': 7},
  ]

  return render_template(
      'player.html', player_name=player_name, activities=activities,
  )

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
