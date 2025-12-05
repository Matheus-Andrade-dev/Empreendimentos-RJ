import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Route, Routes, Link, useNavigate } from 'react-router-dom';

function App() {
  const [projects, setProjects] = useState([]);
  const [editingProject, setEditingProject] = useState(null);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const apiUrl = 'http://localhost:5000/projects';

  useEffect(() => {
    axios.get(apiUrl)
      .then(response => setProjects(response.data))
      .catch(error => console.error('Erro ao buscar Empreendimentos:', error));
  }, []);

  const handleDeleteProject = (projectId) => {
    axios.delete(`${apiUrl}/${projectId}`)
      .then(() => {
        setProjects(prevProjects => prevProjects.filter(project => project._id !== projectId));
      })
      .catch(error => console.error('Erro ao deletar Empreendimenos:', error));
  };

  const handleEditProject = (project) => {
    setEditingProject(project._id);
    setNewProject({ name: project.name, description: project.description });
  };

  const handleUpdateProject = () => {
    axios.put(`${apiUrl}/${editingProject}`, newProject)
      .then(() => {
        setProjects(prevProjects => prevProjects.map(project =>
          project._id === editingProject ? { ...project, ...newProject } : project
        ));
        setEditingProject(null);
        setNewProject({ name: '', description: '' });
      })
      .catch(error => console.error('Erro ao atualizar projeto:', error));
  };

  return (
    <Router>
      <div>
        <header>
          <img src="logo.png" alt="Logo" style={{ height: '40px', width:'40px', borderRadius:'50%' }} />
          <nav>
            <Link to="/" style={{ margin: '0 15px' }}>HOME</Link>
            <Link to="/projects" style={{ margin: '0 15px' }}>LISTA DE EMPREENDIMENTOS</Link>
            <Link to="/add" style={{ margin: '0 15px' }}><button>CADASTRAR</button></Link>
          </nav>
        </header>

        <Routes>
          {/* Página Home criada para instruir o usuário */}
          <Route path="/" element={
            <section id="home">
              
                <ul>

                  <h2>Bem-vindo à página de Empreendimentos RJ</h2>
                  
                  <p>
                    <h3>Objetivo:</h3>
                    <li> Este site foi desenvolvido para ajudar micro e pequenos empreendimentos da cidade do Rio de Janeiro.</li>
                  </p>

                  <p>
                    <h3> O que você pode fazer aqui:</h3>
                    <li>Visualizar Empreendimentos: Na página inicial, você encontrará uma lista completa dos empreendimentos cadastrados, com detalhes como nome, descrição e imagens de cada um. Caso não haja nenhum empreendimento cadastrado, você verá uma mensagem informando isso.</li>
                    <li>Adicionar um Novo Empreendimento: Para cadastrar um novo empreendimento, basta clicar no botão "Cadastrar" no menu. Você será levado a uma página onde poderá inserir o nome, descrição e até carregar uma imagem para o seu empreendimento. Após preencher os campos, é só clicar em "Adicionar Empreendimento".</li>
                    <li>Editar ou Atualizar Empreendimentos: Se você deseja atualizar os detalhes de um empreendimento, clique no botão "Editar" ao lado do empreendimento desejado. Assim, você poderá modificar o nome ou a descrição do projeto e salvar as alterações.</li>
                    <li>Excluir Empreendimentos: Se, por algum motivo, você quiser remover um empreendimento da lista, você pode clicar no botão "Deletar" ao lado do projeto. Essa ação excluirá permanentemente o empreendimento da lista.</li>
                  </p>

                  <p>
                    <h3>Como Navegar?</h3>
                    <li>Página Inicial: A primeira página que você verá ao acessar o site é a Home, onde você encontrará uma breve introdução e explicação sobre o sistema.</li>
                    <li>Lista de Empreendimentos: Clique em "Lista de Empreendimentos" no menu para visualizar todos os empreendimentos cadastrados.</li>               
                    <li>Cadastro de Empreendimentos: Clique em "Cadastrar" para adicionar um novo empreendimento à lista.</li>
                  </p>

                  <p>  
                    <h3>Benefícios da Plataforma:</h3>
                      
                    <li>Fácil acesso e visualização de informações sobre empreendimentos.</li>
                    <li> Processo simplificado para adicionar, editar e excluir projetos.</li>
                  </p>

                </ul>

            </section>

          } />

          {/* Lista de Empreendimentos */}
          <Route path="/projects" element={
            <section id="projectList">
              <h2>Empreendimentos Rio de Janeiro</h2>
              {projects.length === 0 ? (
                <p>Nenhum empreendimento foi adicionado ainda.</p>
              ) : (
                <ul>
                  {projects.map((project) => (
                    <li key={project._id}>
                      {editingProject === project._id ? (
                        <section className="editing-section">
                          <h3>Atualizar Empreendimento</h3>
                          <input
                            type="text"
                            name="name"
                            value={newProject.name}
                            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                            placeholder="Nome do Projeto"
                          />
                          <input
                            type="text"
                            name="description"
                            value={newProject.description}
                            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                            placeholder="Descrição do Projeto"
                          />
                          <div className="edit-buttons">
                            <button onClick={handleUpdateProject}>Salvar Alterações</button>
                            <button className="delete-btn" onClick={() => handleDeleteProject(project._id)}>Deletar</button>
                          </div>
                        </section>
                      ) : (
                        <>
                          <strong>Nome:</strong> {project.name}
                          <br />
                          {project.image_path && (
                            <img
                              src={`http://localhost:5000/uploads/${project.image_path}`}
                              alt="Imagem do Empreendimento"
                              style={{ width: '200px', height: 'auto', margin: '10px 0' }}
                            />
                          )}
                          <strong>Descrição:</strong> {project.description}
                          <br />
                          <button onClick={() => handleDeleteProject(project._id)}>Deletar</button>
                          <button onClick={() => handleEditProject(project)}>Editar</button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          } />

          {/* Formulário de Adicionar Projeto */}
          <Route path="/add" element={<ProjectForm setProjects={setProjects} />} />
        </Routes>
      </div>
    </Router>
  );
}

function ProjectForm({ setProjects }) {
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [image, setImage] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const apiUrl = 'http://localhost:5000/projects';
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProject(prevState => ({ ...prevState, [name]: value }));
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleAddProject = () => {
    if (!newProject.name || !newProject.description || !image) {
      setErrorMessage('Por favor, preencha todos os campos (Nome, Descrição e Imagem).');
      return;
    }

    const formData = new FormData();
    formData.append('name', newProject.name);
    formData.append('description', newProject.description);
    formData.append('image', image);

    setErrorMessage('');
    axios.post(apiUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
      .then(response => {
        setProjects(prevProjects => [...prevProjects, { ...newProject, _id: response.data }]);
        setNewProject({ name: '', description: '' });
        setImage(null);
        navigate('/');
      })
      .catch(error => console.error('Erro ao adicionar projeto:', error));
  };

  return (
    <section id="addProject" style={{ marginTop: '50px' }}>

      <h2>Adicionar Novo Empreendimento</h2>
      <input
        type="text"
        name="name"
        value={newProject.name}
        onChange={handleInputChange}
        placeholder="Nome do Empreendimento"
      />
      <input
        type="text"
        name="description"
        value={newProject.description}
        onChange={handleInputChange}
        placeholder="Descrição do Empreendimento"
      />
      <input
        type="file"
        name="image"
        onChange={handleImageChange}
      />
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
      <button onClick={handleAddProject}>Adicionar Empreendimento</button>

    </section>
  );
}

export default App;