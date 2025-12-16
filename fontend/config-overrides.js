const { alias } = require('react-app-rewire-alias');

module.exports = function override(config) {
  alias({
    '@src': 'src',
    '@utils': 'src/Utils',
    '@pages': 'src/Pages',
    '@components': 'src/Components',
    '@services': 'src/Services',
    '@images': 'src/Resource/Images',
  })(config);

  return config;
};
