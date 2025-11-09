from flask import Flask, jsonify
from flask_cors import CORS
from cassandra.cluster import Cluster
from datetime import date
app = Flask(__name__)
CORS(app)  # Cho phép frontend truy cập từ port khác

@app.route('/')
def home():
    return "Backend is running"



@app.route('/api/latest')
def get_latest():
    cluster = Cluster(['127.0.0.1'])
    session = cluster.connect('realtime')

    today = str(date.today())
    query = f"SELECT * FROM btc_kpi WHERE day='{today}' ORDER BY ts DESC LIMIT 50;"
    rows = session.execute(query)

    data = [{'ts': r.ts, 'close': r.close, 'volume': r.volume} for r in rows]
    data = sorted(data, key=lambda x: x['ts'])
    cluster.shutdown()
    return jsonify(data)


if __name__ == '__main__':
    app.run(debug=True, port=5000)

