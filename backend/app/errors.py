class HotelError(Exception):
    """Base domain error carrying an HTTP status code."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.status_code = status_code


class ValidationError(HotelError):
    """Raised when user input violates domain constraints."""

    def __init__(self, message: str):
        super().__init__(message, status_code=400)


class NotFoundError(HotelError):
    """Raised when a requested domain entity does not exist."""

    def __init__(self, message: str):
        super().__init__(message, status_code=404)
