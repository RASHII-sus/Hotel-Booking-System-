import tempfile
import unittest
from pathlib import Path

from app import create_app
from app.config import Config
from app.db import init_db


class BaseApiTestCase(unittest.TestCase):
    """Shared isolated SQLite database fixture for backend API tests."""

    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self._orig_data_dir = Config.DATA_DIR
        self._orig_db_path = Config.DB_PATH
        Config.DATA_DIR = Path(self.tmp_dir.name)
        Config.DB_PATH = Config.DATA_DIR / "test_hotel.db"
        self.app = create_app()
        init_db()
        self.client = self.app.test_client()

    def tearDown(self):
        Config.DATA_DIR = self._orig_data_dir
        Config.DB_PATH = self._orig_db_path
        self.tmp_dir.cleanup()
