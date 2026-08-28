require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tarefasdb';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let db;

async function connectDB() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  db = client.db();
  console.log(`Conectado ao MongoDB: ${db.databaseName}`);
}

// ---------- ROTAS CRUD ----------

// CREATE
app.post('/api/tarefas', async (req, res) => {
  try {
    const { titulo, descricao, concluida } = req.body;
    if (!titulo) {
      return res.status(400).json({ erro: 'Campo "titulo" é obrigatório.' });
    }
    const novaTarefa = {
      titulo,
      descricao: descricao || '',
      concluida: Boolean(concluida) || false,
      criadaEm: new Date()
    };
    const resultado = await db.collection('tarefas').insertOne(novaTarefa);
    res.status(201).json({ _id: resultado.insertedId, ...novaTarefa });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao criar tarefa.' });
  }
});

// READ - listar todas
app.get('/api/tarefas', async (req, res) => {
  try {
    const tarefas = await db.collection('tarefas').find().sort({ criadaEm: -1 }).toArray();
    res.json(tarefas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao listar tarefas.' });
  }
});

// READ - buscar uma pelo id
app.get('/api/tarefas/:id', async (req, res) => {
  try {
    const tarefa = await db.collection('tarefas').findOne({ _id: new ObjectId(req.params.id) });
    if (!tarefa) return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    res.json(tarefa);
  } catch (err) {
    console.error(err);
    res.status(400).json({ erro: 'ID inválido.' });
  }
});

// UPDATE
app.put('/api/tarefas/:id', async (req, res) => {
  try {
    const { titulo, descricao, concluida } = req.body;
    const atualizacao = {};
    if (titulo !== undefined) atualizacao.titulo = titulo;
    if (descricao !== undefined) atualizacao.descricao = descricao;
    if (concluida !== undefined) atualizacao.concluida = Boolean(concluida);

    const resultado = await db.collection('tarefas').findOneAndUpdate(
      { _id: new ObjectId(req.params.id) },
      { $set: atualizacao },
      { returnDocument: 'after' }
    );

    if (!resultado) return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    res.json(resultado);
  } catch (err) {
    console.error(err);
    res.status(400).json({ erro: 'ID inválido ou erro ao atualizar.' });
  }
});

// DELETE
app.delete('/api/tarefas/:id', async (req, res) => {
  try {
    const resultado = await db.collection('tarefas').deleteOne({ _id: new ObjectId(req.params.id) });
    if (resultado.deletedCount === 0) return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(400).json({ erro: 'ID inválido.' });
  }
});

// ---------- INICIALIZAÇÃO ----------

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Falha ao conectar no MongoDB:', err.message);
    process.exit(1);
  });
