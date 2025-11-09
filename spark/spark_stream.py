import tensorflow as tf
from pyspark.sql import SparkSession
from pyspark.sql.functions import col, from_json
from pyspark.sql.types import StructType, StructField, FloatType, IntegerType
from cassandra.cluster import Cluster
import numpy as np
from datetime import date

spark = (
    SparkSession.builder
    .appName("BitcoinStream")
    .config(
        "spark.jars.packages",
        "org.apache.spark:spark-sql-kafka-0-10_2.12:3.5.3,"
        "org.apache.spark:spark-streaming-kafka-0-10_2.12:3.5.3,"
        "org.apache.kafka:kafka-clients:3.7.1"
    )
    .getOrCreate()
)
spark.sparkContext.setLogLevel("WARN")


cluster = Cluster(["127.0.0.1"])
session = cluster.connect("realtime")


model = tf.keras.models.load_model(
    "/home/phong/Desktop/Projects/CDCNTT/spark/models/model.keras"
)
print("Load mô hình thành công")

schema = StructType([
    StructField("ts", IntegerType()),
    StructField("open", FloatType()),
    StructField("high", FloatType()),
    StructField("low", FloatType()),
    StructField("close", FloatType()),
    StructField("volume", FloatType()),
    StructField("quote_asset_volume", FloatType()),
    StructField("number_of_trades", FloatType()),
    StructField("taker_buy_base_asset_volume", FloatType()),
    StructField("taker_buy_quote_asset_volume", FloatType())
])

df = (
    spark.readStream
    .format("kafka")
    .option("kafka.bootstrap.servers", "localhost:9092")
    .option("subscribe", "btc_topic")
    .option("startingOffsets", "latest")
    .load()
)

parsed_df = df.selectExpr("CAST(value AS STRING)").select(
    from_json(col("value"), schema).alias("data")
).select("data.*")

buffer = []

def process_batch(batch_df, batch_id):
    global buffer

    if batch_df.count() == 0:
        return

    pandas_df = batch_df.toPandas()

    # Nối thêm dữ liệu mới vào buffer
    new_rows = pandas_df[[
        "open", "high", "low", "close", "volume",
        "quote_asset_volume", "number_of_trades",
        "taker_buy_base_asset_volume", "taker_buy_quote_asset_volume"
    ]].values.tolist()
    buffer.extend(new_rows)

    # Giữ lại tối đa 60 bước gần nhất
    if len(buffer) > 60:
        buffer = buffer[-60:]

    print(f"[Batch {batch_id}] Có {len(buffer)} điểm trong buffer.")

    # Nếu đủ 60 mẫu → dự đoán
    if len(buffer) >= 60:
        X = np.array(buffer).reshape(1, 60, 9)
        y_pred = model.predict(X, verbose=0)
        print(f"[Batch {batch_id}] Dự đoán giá BTC: {y_pred.flatten()[0]:.2f}")
    else:
        print(f"[Batch {batch_id}] Chưa đủ dữ liệu ({len(buffer)}/60) → bỏ qua dự đoán.")

    current_day = str(date.today())
    for i, row in pandas_df.iterrows():
        session.execute(
            """
            INSERT INTO btc_kpi (day, ts, open, high, low, close, volume)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (current_day, int(row.ts), float(row.open),
             float(row.high), float(row.low),
             float(row.close), float(row.volume))
        )

query = (
    parsed_df.writeStream
    .foreachBatch(process_batch)
    .outputMode("update")
    .start()
)
query.awaitTermination()

