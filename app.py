import sqlite3
from flask import Flask, jsonify, render_template

app = Flask(__name__)

def getDbConnection():
    conn = sqlite3.connect('songs.db')
    conn.row_factory = sqlite3.Row
    return conn

def initDb():
    conn = getDbConnection()
    cursor = conn.cursor()
    cursor.execute("DROP TABLE IF EXISTS songs")
    cursor.execute("""
        CREATE TABLE songs (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            artist TEXT NOT NULL,
            src TEXT NOT NULL
        )
    """)

    songsData = [
        ('12 Saal', 'Bilal Saeed', 'static/songs/12-saal.m4a'),
        ('Aapka Kya Hoga Janabe Ali', 'Mika Singh', 'static/songs/aapka-kya-hoga-janebe-ali.m4a'),
        ('Aashiqaan De', 'Flint J', 'static/songs/ashiqaan-de.m4a'),
        ('Bang Bang', 'Vishal Shekhar, Benny, Neeti', 'static/songs/bang-bang.m4a'),
        ('Blue Eyes', 'Honey Singh', 'static/songs/blue-eyes.m4a'),
        ('Coca Cola Tu', 'Tony Kakkar', 'static/songs/coca-cola-tu.m4a'),
        ('Haule Haule', 'Sukhwinder Singh', 'static/songs/haule-haule.m4a'),
        ('Hua Hain Aaj Pehli Baar', 'Armaan Malik, Palak Muchhal, Amaal Mallik', 'static/songs/hua-hain-aaj-pehli-bar.m4a'),
        ('Laal Pari', 'Simar Kaur, Amanjot Singh Panwar, Yo Yo Honey Singh', 'static/songs/laal-pari.m4a'),
        ('Maand', 'Bayaan, Hasan Raheem, Rovalio', 'static/songs/maand.m4a'),
        ('One Bottle Down', 'Honey Singh', 'static/songs/one-bottle-down.m4a'),
        ('Pal Pal', 'Afusic', 'static/songs/pal-pal.m4a'),
        ('Right Now Now', "Sunidhi Chauhan, Suzanne D'Mello, Wajid Ali", 'static/songs/right-now.m4a'),
        ('Tumhi Ho Bandhu', 'Pritam Chakraborty, Kavita Seth, Neeraj Shridhar, Irshad Kamil', 'static/songs/tumhi-ho-bandhu.m4a'),
        ('Wavy', 'Karan Aujla', 'static/songs/wavy.m4a'),
    ]
    cursor.executemany("INSERT INTO songs (title, artist, src) VALUES (?, ?, ?)", songsData)

    conn.commit()
    conn.close()


# Initialize DB on startup
with app.app_context():
    initDb()


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/songs')
def getSongs():
    # Fetch all songs from the database.
    conn = getDbConnection()
    songs = conn.execute('SELECT * FROM songs').fetchall()
    conn.close()
    songsList = [dict(row) for row in songs]
    return jsonify(songsList)


if __name__ == '__main__':
    app.run(debug=True)
