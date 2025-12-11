import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:3001';

function App() {
  const [books, setBooks] = useState([]);
  const [newBook, setNewBook] = useState({ title: '', author: '', year: '', genre: '' });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await axios.get(`${API_URL}/books`);
      setBooks(response.data.data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewBook({ ...newBook, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/books`, newBook);
      setNewBook({ title: '', author: '', year: '', genre: '' });
      fetchBooks();
    } catch (error) {
      console.error('Error adding book:', error);
    }
  };

  const handleToggleAvailability = async (id, currentStatus) => {
    try {
      await axios.patch(`${API_URL}/books/${id}`, { available: !currentStatus });
      fetchBooks();
    } catch (error) {
      console.error('Error updating availability:', error);
    }
  };

  const handleDelete = async (id) => {
      try {
          await axios.delete(`${API_URL}/books/${id}`);
          fetchBooks();
      } catch (error) {
          console.error('Error deleting book:', error);
      }
  }

  return (
    <div className="App">
      <h1>Biblioteca Municipal</h1>

      <div className="add-book-form">
        <h2>Agregar Nuevo Libro</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Título"
            value={newBook.title}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="author"
            placeholder="Autor"
            value={newBook.author}
            onChange={handleInputChange}
            required
          />
          <input
            type="number"
            name="year"
            placeholder="Año"
            value={newBook.year}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="genre"
            placeholder="Género"
            value={newBook.genre}
            onChange={handleInputChange}
            required
          />
          <button type="submit">Agregar Libro</button>
        </form>
      </div>

      <div className="book-list">
        <h2>Catálogo de Libros</h2>
        {books.length === 0 ? (
          <p>No hay libros disponibles.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Título</th>
                <th>Autor</th>
                <th>Año</th>
                <th>Género</th>
                <th>Disponible</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.year}</td>
                  <td>{book.genre}</td>
                  <td>{book.available ? 'Sí' : 'No'}</td>
                  <td>
                    <button onClick={() => handleToggleAvailability(book.id, book.available)}>
                      {book.available ? 'Prestar' : 'Devolver'}
                    </button>
                    <button onClick={() => handleDelete(book.id)} style={{marginLeft: '10px', backgroundColor: '#ff4444'}}>
                        Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;
