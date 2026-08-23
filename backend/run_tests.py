import unittest

if __name__ == "__main__":
    loader = unittest.TestLoader()
    suite = loader.discover("app/tests")
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    if result.wasSuccessful():
        print("\nALL BACKEND ENGINE UNIT TESTS PASSED SUCCESSFULLY! 100% CLEAN.")
    else:
        exit(1)

