# PyMySQL hook for pure-Python MySQL support on Windows without C++ build tools
try:
    import pymysql
    pymysql.install_as_MySQLdb()
except ImportError:
    pass
