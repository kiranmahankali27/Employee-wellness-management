import sqlite3
import logging
from datetime import datetime

logging.basicConfig(
    filename="library.log",
    level=logging.INFO,
    format="%(asctime)s - %(message)s"
)

class Book:
    def __init__(self,title,author,quantity):
        self.title=title
        self.author=author
        self.quantity=quantity


class Member:
    def __init__(self,name):
        self.name=name

class Library:
    def __init__(self):
        self.conn=sqlite3.connect(":memory:")
        self.cursor = self.conn.cursor()
        self.create_tables()

    def create_tables(self):
        self.cursor.execute("""
        CREATE TABLE books (
            title TEXT PRIMARY KEY,
            author TEXT,
            quantity INTEGER
        )
        """)

        self.cursor.execute("""
            CREATE TABLE members(
                name TEXT PRIMARY KEY
            )
        """)

        self.cursor.execute("""
        CREATE TABLE issued_books(
            member_name TEXT,
            book_title TEXT           
        )
        """)

        self.conn.commit()

    def add_book(self,title,author,quantity):
        self.cursor.execute(
            "SELECT quantity FROM books WHERE title=?",
            (title,)
        )
        result=self.cursor.fetchone()
        if result:
            new_quantity=result[0]+quantity
            self.cursor.execute(
                "UPDATE books SET quantity=? WHERE title=?"
            )
        else:
            self.cursor.execute(
                "INSERT INTO books VALUES (?, ?, ?)",
                (title,author,quantity)
            )
        self.conn.commit()
        return True
    def register_member(self,name):
        self.cursor.execute(
            "SELECT * FROM members WHERE name=?",
            (name,)
        )
        if self.cursor.fetchone():
            return False
        
        self.cursor.execute(
            "INSERT INTO members VALUES (?)",
            (name,)
        )
        self.conn.commit()
        return True
    def issue_book(self,member_name,book_title):
        self.cursor.execute(
            "SELECT * FROM members WHERE name=?",
            (member_name,)
        )

        if not self.cursor.fetchone():
            return False
        self.cursor.execute(
            "SELECT quantity FROM books WHERE title=?",
            (book_title,)
        )

        book=self.cursor.fetchone()

        if not book or book[0]<=0:
            return False
        self.cursor.execute(
            "UPDATE books SET quantity=quantity-1 WHERE title=?",
            (book_title,)
        )
        self.cursor.execute(
            "INSERT INTO issued_books VALUES (?, ?)",
            (member_name, book_title)
        )

        self.conn.commit()

        logging.info(
            f"ISSUED | member: {member_name} | Book: {book_title}"
        )
        return True
    
    def return_book(self, member_name, book_title):
        self.cursor.execute(
            """
            SELECT * FROM issued_books
            WHERE member_name=? AND book_title=?
            """,\
            (member_name, book_title)
        )
        if not self.cursor.fetchone():
            return False
        self.cursor.execute(
            """
            DELETE FROM issued_books
            WHERE member_name=? AND book_title=?
            """,
            (member_name, book_title)
        )
        self.cursor.execute(
            """
            UPDATE books
            SET quantity = quantity +1
            WHERE title=?
            """,
            (book_title,)
        )

        self.conn.commit()
        logging.info(
            f"RETURNED | Member: {member_name} | Book: {book_title}"
        )
        return True
    def available_books(self):
        self.cursor.execute(
            "SELECT title, author, quantity FROM books"
        )
        return self.cursor.fetchone()
    def borrowed_books(self,member_name):
        self.cursor.execute(
            """
            SELECT book_title
            FROM issued_books
            WHERE member_name=?
            """,
            (member_name,)
        )

        return [row[0] for row in self.cursor.fetchall()]

if __name__=="__main__":
    lib=Library()

    print(lib.add_book("Python","Guido",5))
    print(lib.add_book("Java","James",3))

    print(lib.register_member("Kiran"))
    print(lib.register_member("Kiran"))

    print(lib.issue_book("Kiran","Python"))

    print(lib.available_books())

    print(lib.borrowed_books("Kiran"))
    print(lib.return_book("Kiran","Python"))

    print(lib.available_books())