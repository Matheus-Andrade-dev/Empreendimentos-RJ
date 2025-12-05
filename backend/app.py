from flask import Flask, jsonify, request, send_from_directory
from pymongo import MongoClient
from bson.objectid import ObjectId
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os

app = Flask(__name__)
CORS(app)  # Habilita o CORS para permitir requisições do frontend

client = MongoClient('mongodb://mongo:27017/')
db = client.ongdb  # Conecta ao banco de dados chamado "Mongdb"

#---------------------funcionalidade única--------------------------
# Configuração para upload de imagens
UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Cria a pasta de uploads.
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Rota para adicionar um novo projeto com upload da imagem.
@app.route('/projects', methods=['POST'])
def add_project():
    name = request.form.get('name')
    description = request.form.get('description')
    image = request.files.get('image')

    if not name or not description or not image:
        return jsonify({'error': 'Nome, descrição e imagem são obrigatórios'}), 400

    # Salvar a imagem no servidor.
    filename = secure_filename(image.filename)
    image_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    image.save(image_path)

    # Salvar o projeto no Mongodb com o caminho da imagem.
    new_project = {
        'name': name,
        'description': description,
        'image_path': filename
    }
    result = db.projects.insert_one(new_project)

    return jsonify(str(result.inserted_id)), 201

#-------------------------Fim funcionalidade única--------------------

# Função auxiliar para converter ObjectId e outros campos
def convert_objectid(data):
    if isinstance(data, list):
        return [convert_objectid(item) for item in data]
    if isinstance(data, dict):
        return {key: convert_objectid(value) for key, value in data.items()}
    if isinstance(data, ObjectId):
        return str(data)
    return data

# Rota para listar todos os empreendimentos
@app.route('/projects', methods=['GET'])
def get_projects():
    projects = list(db.projects.find({}))  # Recupera todos os empreendimentos do MongoDB
    projects = convert_objectid(projects)  # Converte ObjectId para string
    return jsonify(projects), 200

# Rota para visualizar detalhes de um empreendimento específico
@app.route('/projects/<project_id>', methods=['GET'])
def get_project_details(project_id):
    project = db.projects.find_one({"_id": ObjectId(project_id)})
    if project:
        project = convert_objectid(project)  # Converte ObjectId para string
        return jsonify(project), 200
    return jsonify({"error": "Empreendimento não encontrado"}), 404

# Rota para remover um empreendimento do MongoDB
@app.route('/projects/<project_id>', methods=['DELETE'])
def delete_project(project_id):
    result = db.projects.delete_one({"_id": ObjectId(project_id)})
    if result.deleted_count > 0:
        return jsonify({"message": "Empreendimento deletado com sucesso"}), 200
    return jsonify({"error": "Empreendimento não encontrado"}), 404

# Rota para atualizar um empreendimento
@app.route('/projects/<project_id>', methods=['PUT'])
def update_project(project_id):
    updated_data = request.get_json()
    result = db.projects.update_one(
        {"_id": ObjectId(project_id)},
        {"$set": updated_data}
    )
    if result.modified_count > 0:
        return jsonify({"message": "Empreendimento atualizado com sucesso"}), 200
    return jsonify({"error": "Empreendimento não encontrado"}), 404

# Rota para servir a imagem
@app.route('/uploads/<filename>')
def get_image(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
