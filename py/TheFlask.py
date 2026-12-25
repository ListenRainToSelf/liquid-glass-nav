from flask import Flask
import 测试
app = Flask(__name__)

@app.route('/')
def UrlMap():
    AppUrlMap=app.url_map
    return str(AppUrlMap)

GetOnline=[测试.hello,测试.hello2]
for i in GetOnline:
    app.add_url_rule('/'+i.__name__,i.__name__,i)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080)