module.exports = ({ config }) => {
  const [owner, repository] = (process.env.GITHUB_REPOSITORY || '').split('/');
  const isUserOrOrganizationSite =
    repository &&
    owner &&
    repository.toLowerCase() === `${owner.toLowerCase()}.github.io`;

  return {
    ...config,
    experiments: {
      ...config.experiments,
      baseUrl:
        repository && !isUserOrOrganizationSite ? `/${repository}` : '/',
    },
  };
};
