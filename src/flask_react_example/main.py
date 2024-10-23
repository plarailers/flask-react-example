import time
from threading import Thread
from flask import Flask, jsonify
from flask_react_example.railway import create_railway

# サーバの設定です。
app = Flask(__name__, static_url_path="", static_folder="../../ui/dist")


# 路線の状態です。
railway = create_railway()


# 状態を取得する API です。
@app.route("/api/state")
def get_state():
    return jsonify(
        {
            "junctions": {
                junction_id: {
                    "id": junction.id,
                    "direction": junction.direction,
                }
                for junction_id, junction in railway.junctions.items()
            },
            "sections": {
                section_id: {
                    "id": section.id,
                    "length": section.length
                }
                for section_id, section in railway.sections.items()
            },
            "trains": {
                train_id: {
                    "id": train.id,
                    "speed": train.speed,
                    "section_id": train.section.id,
                    "mileage": train.mileage,
                }
                for train_id, train in railway.trains.items()
            },
        }
    )


# 状態を更新するループです。
def update_state_loop():
    while True:
        for _, train in railway.trains.items():
            train.move_forward(train.speed)
        time.sleep(0.1)


def main():
    # 状態を更新するためのスレッドを立てます。
    update_state_thread = Thread(target=update_state_loop, daemon=True)
    update_state_thread.start()

    # サーバを起動します。
    app.run(debug=True)


if __name__ == "__main__":
    main()
