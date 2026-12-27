// The settings page of the GitHub connector, where the user saves the token.
// A plain script in AMD shape, written without a build step.
window.rosettaStudio.define('rosetta-studio.github', ['react', '@mui/material'], (React, Mui) => {
  const h = React.createElement;
  let api;

  const TOKEN_PAGE = 'https://github.com/settings/personal-access-tokens/new';
  const MARK = 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.1c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .3.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z';
  const GitHubIcon = (props) => h(Mui.SvgIcon, { viewBox: '0 0 24 24', ...props }, h('path', { d: MARK }));
  const messageOf = (error) => String((error && error.message) || error).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');

  const GitHubSettings = () => {
    const [saved, setSaved] = React.useState(null);
    const [token, setToken] = React.useState('');
    const [notice, setNotice] = React.useState(null);

    const refresh = () => api.ipc.invoke('github-connector:has-token').then(setSaved);
    const run = (work, text) => work()
      .then(refresh)
      .then(() => setNotice({ severity: 'success', text }))
      .catch((error) => setNotice({ severity: 'error', text: messageOf(error) }));
    React.useEffect(() => {
      refresh().catch((error) => setNotice({ severity: 'error', text: messageOf(error) }));
    }, []);

    // Not a <form>: Studio's window reloads when one is submitted.
    const save = () => {
      setNotice({ severity: 'info', text: 'Checking the token with GitHub...' });
      run(
        () => api.ipc.invoke('github-connector:save-token', token).then(() => setToken('')),
        'GitHub accepted the token and it is saved in the keystore. Now press Connect next to GitHub under AI Settings > MCP Servers (Disconnect first if it is connected).',
      );
    };
    const remove = () => run(
      () => api.ipc.invoke('github-connector:remove-token'),
      'Token removed. If GitHub is still connected under AI Settings > MCP Servers, press Disconnect there.',
    );

    return h(Mui.Stack, { spacing: 2, sx: { maxWidth: 720 } },
      h(Mui.Typography, { variant: 'body2' }, 'The AI assistant works on GitHub with a token of yours. Before it changes anything it asks you in the chat, unless the chat is on Autopilot or you chose "Allow for this chat".'),
      h(Mui.Typography, { variant: 'body2', component: 'div' },
        'Create a fine-grained token at ',
        h(Mui.Link, { href: TOKEN_PAGE, target: '_blank', rel: 'noreferrer' }, TOKEN_PAGE),
        ', for the repositories the assistant may use, with these repository permissions: Contents, Issues and Pull requests set to Read and write, and Metadata. Set them to Read-only if it should never change anything.'),
      saved === null ? null : h(Mui.Box, null, h(Mui.Chip, { size: 'small', color: saved ? 'success' : 'default', label: saved ? 'Token saved' : 'No token saved' })),
      h(Mui.Stack, { direction: 'row', spacing: 1 },
        h(Mui.TextField, {
          type: 'password', size: 'small', fullWidth: true, autoComplete: 'off',
          label: saved ? 'New token' : 'GitHub token', value: token,
          onChange: (event) => setToken(event.target.value),
          onKeyDown: (event) => { if (event.key === 'Enter' && token.trim()) save(); },
        }),
        h(Mui.Button, { variant: 'contained', disabled: !token.trim(), onClick: save }, 'Save'),
        saved ? h(Mui.Button, { color: 'error', onClick: remove }, 'Remove') : null),
      notice ? h(Mui.Alert, { severity: notice.severity }, notice.text) : null);
  };

  return {
    activate(extensionApi) {
      api = extensionApi;
      api.settings.addPage({
        id: 'github-connector',
        label: 'GitHub',
        description: 'The GitHub token of the AI assistant.',
        icon: GitHubIcon,
        category: 'AI connectors',
        Component: GitHubSettings,
      });
    },
  };
});
