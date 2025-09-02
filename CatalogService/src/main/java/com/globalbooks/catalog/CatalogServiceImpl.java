package com.globalbooks.catalog;

import com.globalbooks.catalog.dao.BookDAO;
import com.globalbooks.catalog.dao.BookDAOImpl;
import com.globalbooks.catalog.model.Book;

import javax.jws.WebService;
import java.util.List;

@WebService(endpointInterface = "com.globalbooks.catalog.CatalogService",
           targetNamespace = "http://catalog.globalbooks.com/",
           serviceName = "CatalogService",
           portName = "CatalogServicePort")
public class CatalogServiceImpl implements CatalogService {

    private BookDAO bookDAO;

    public CatalogServiceImpl() {
        this.bookDAO = new BookDAOImpl();
    }

    @Override
    public List<Book> getAllBooks() {
        return bookDAO.getAllBooks();
    }

    @Override
    public Book getBookById(int bookId) {
        return bookDAO.getBookById(bookId);
    }

    @Override
    public Book getBookByIsbn(String isbn) {
        return bookDAO.getBookByIsbn(isbn);
    }

    @Override
    public List<Book> getBooksByCategory(String category) {
        return bookDAO.getBooksByCategory(category);
    }

    @Override
    public List<Book> searchBooks(String searchTerm) {
        return bookDAO.searchBooks(searchTerm);
    }

    @Override
    public boolean updateStock(int bookId, int newStock) {
        return bookDAO.updateStock(bookId, newStock);
    }

    @Override
    public double getBookPrice(int bookId) {
        Book book = bookDAO.getBookById(bookId);
        return book != null ? book.getPrice() : 0.0;
    }

    @Override
    public boolean isBookAvailable(int bookId) {
        Book book = bookDAO.getBookById(bookId);
        return book != null && book.getStock() > 0;
    }
}