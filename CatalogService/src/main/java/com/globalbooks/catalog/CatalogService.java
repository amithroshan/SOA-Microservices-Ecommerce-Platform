package com.globalbooks.catalog;

import com.globalbooks.catalog.model.Book;
import javax.jws.WebMethod;
import javax.jws.WebParam;
import javax.jws.WebService;
import java.util.List;

@WebService(name = "CatalogService", 
           targetNamespace = "http://catalog.globalbooks.com/",
           serviceName = "CatalogService")
public interface CatalogService {

    @WebMethod
    List<Book> getAllBooks();

    @WebMethod
    Book getBookById(@WebParam(name = "bookId") int bookId);

    @WebMethod
    Book getBookByIsbn(@WebParam(name = "isbn") String isbn);

    @WebMethod
    List<Book> getBooksByCategory(@WebParam(name = "category") String category);

    @WebMethod
    List<Book> searchBooks(@WebParam(name = "searchTerm") String searchTerm);

    @WebMethod
    boolean updateStock(@WebParam(name = "bookId") int bookId, 
                       @WebParam(name = "newStock") int newStock);

    @WebMethod
    double getBookPrice(@WebParam(name = "bookId") int bookId);

    @WebMethod
    boolean isBookAvailable(@WebParam(name = "bookId") int bookId);
}