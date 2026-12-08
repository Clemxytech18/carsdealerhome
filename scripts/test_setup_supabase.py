import contextlib
import io
import os
import unittest
from unittest.mock import patch
import setup_supabase as setup


class MigrationSafetyTests(unittest.TestCase):
    def run_setup(self, args, request, state, query):
        with patch.dict(os.environ, {'SUPABASE_ACCESS_TOKEN': 'test-token'}), patch('sys.argv', ['setup_supabase.py', *args]), patch.object(setup, 'request', request), patch.object(setup, 'state', state), patch.object(setup, 'query', query), contextlib.redirect_stdout(io.StringIO()):
            setup.main()

    def test_wrong_project_is_rejected_before_sql(self):
        from unittest.mock import Mock
        query = Mock()
        with self.assertRaisesRegex(RuntimeError, 'identity'):
            self.run_setup([], Mock(return_value={'id': 'wrong-project'}), Mock(), query)
        query.assert_not_called()

    def test_existing_untracked_schema_is_not_overwritten(self):
        from unittest.mock import Mock
        query = Mock()
        with self.assertRaisesRegex(RuntimeError, 'already exist'):
            self.run_setup([], Mock(return_value={'id': setup.PROJECT_REF}), Mock(return_value=([{'tablename': 'cars', 'rowsecurity': True}], set())), query)
        query.assert_not_called()

    def test_check_mode_does_not_apply_migrations(self):
        from unittest.mock import Mock
        query = Mock()
        self.run_setup(['--check'], Mock(return_value={'id': setup.PROJECT_REF}), Mock(return_value=([], set())), query)
        query.assert_not_called()

    def test_pending_migrations_are_atomic_and_verified(self):
        from unittest.mock import Mock
        versions = {path.name.split('_')[0] for path in (setup.ROOT / 'supabase/migrations').glob('*.sql')}
        states = Mock(side_effect=[([], set()), ([{'tablename': name, 'rowsecurity': True} for name in setup.TABLES], versions)])
        query = Mock(side_effect=[[], [{'id': 'car-images', 'public': True}]])
        self.run_setup([], Mock(return_value={'id': setup.PROJECT_REF}), states, query)
        sql = query.call_args_list[0].args[1]
        self.assertTrue(sql.startswith('BEGIN;'))
        self.assertTrue(sql.endswith('COMMIT;'))
        self.assertIn('schema_migrations', sql)
        self.assertNotIn('test-token', sql)
        self.assertNotIn('DROP TABLE', sql)
        self.assertEqual(query.call_count, 2)


if __name__ == '__main__':
    unittest.main()
