import os
from app import create_app

app = create_app()

if __name__ == '__main__':
    port = int(os.getenv('PORT', '5001'))
    debug = os.getenv('FLASK_DEBUG', 'false').strip().lower() == 'true'
    app.run(host='0.0.0.0', debug=debug, port=port)
