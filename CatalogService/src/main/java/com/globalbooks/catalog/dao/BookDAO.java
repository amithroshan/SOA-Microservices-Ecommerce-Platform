package com.globalbooks.catalog.dao;

import com.globalbooks.catalog.model.Book;
import java.util.List;

public interface BookDAO {
    List<Book> getAllBooks();
    Book getBookById(int id);
    Book getBookByIsbn(String isbn);
    List<Book> getBooksByCategory(String category);
    List<Book> searchBooks(String searchTerm);
    boolean updateStock(int bookId, int newStock);
}