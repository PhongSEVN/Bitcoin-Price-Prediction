import pandas as pd
import time, json
from kafka import KafkaProducer

# Cấu hình
CSV_PATH = "/home/phong/Desktop/Projects/CDCNTT/main.csv"  # đường dẫn file CSV
TOPIC = "btc_topic"
BROKER = "localhost:9092"

# Khởi tạo Kafka Producer
producer = KafkaProducer(
    bootstrap_servers=[BROKER],
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

# Đọc dữ liệu CSV
df = pd.read_csv(CSV_PATH)

# Làm sạch tên cột
df.columns = df.columns.str.strip()

# Giữ lại các cột cần thiết
df = df[['Open', 'High', 'Low', 'Close', 'Volume',
         'Quote asset volume', 'Number of trades',
         'Taker buy base asset volume', 'Taker buy quote asset volume']]

print(f"Streaming {len(df)} records to topic '{TOPIC}'...")

import itertools

for i, row in itertools.cycle(df.iterrows()):  # chạy vô hạn, reset khi hết
    msg = {
        "ts": int(time.time()),
        "open": float(row['Open']),
        "high": float(row['High']),
        "low": float(row['Low']),
        "close": float(row['Close']),
        "volume": float(row['Volume']),
        "quote_asset_volume": float(row['Quote asset volume']),
        "number_of_trades": float(row['Number of trades']),
        "taker_buy_base_asset_volume": float(row['Taker buy base asset volume']),
        "taker_buy_quote_asset_volume": float(row['Taker buy quote asset volume'])
    }
    producer.send(TOPIC, msg)
    print("→ sent:", msg)
    time.sleep(0.05)


producer.flush()
print("Done streaming.")

