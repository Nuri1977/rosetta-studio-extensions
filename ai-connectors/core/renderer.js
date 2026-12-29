// UI half of Rosetta AI connectors: the "AI connectors" page in Settings.
// A plain script in AMD shape, written without a build step so the
// extension installs as it is.
//
// The page lists every connector that is installed, with a switch, its
// settings (folders, text, secrets) and whether its MCP server is running.
// Secrets are typed here and sent to the main half, which keeps them in
// Studio's keystore; the page never gets them back.

window.rosettaStudio.define('rosetta-studio.ai-connectors', ['react', '@mui/material'], (React, Mui) => {
  const h = React.createElement;
  const { useState, useEffect, useCallback } = React;
  let api;

  const call = (channel, ...args) => api.ipc.invoke(channel, ...args);
  const messageOf = (error) => String((error && error.message) || error).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');

  // The AI connectors mark: a plug whose two prongs meet a spark.
  const ConnectorsIcon = (props) =>
    h(
      Mui.SvgIcon,
      { viewBox: '0 0 24 24', ...props },
      h('path', { d: 'M9 3v4M15 3v4', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }),
      h('path', { d: 'M6 7h12v3a6 6 0 0 1-12 0V7z', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round' }),
      h('path', { d: 'M12 16v5', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }),
      h('circle', { cx: 12, cy: 10.5, r: 1.6, fill: 'currentColor' }),
    );

  // Logos keep their own colours, so they always stand on white.
  const Logo = ({ connector }) =>
    h(
      Mui.Box,
      { sx: { width: 40, height: 40, p: 0.75, boxSizing: 'border-box', flexShrink: 0, borderRadius: 1.5, bgcolor: '#fff', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'center' } },
      connector.logo
        ? h('img', { src: connector.logo, alt: '', style: { width: '100%', height: '100%', objectFit: 'contain' }, 'data-testid': `ai-connector-logo-${connector.id}` })
        : h(ConnectorsIcon, { sx: { color: '#475569' } }),
    );

  const Status = ({ connector }) => {
    if (connector.running) return h(Mui.Chip, { size: 'small', color: 'success', label: 'On', 'data-testid': `ai-connector-status-${connector.id}` });
    if (connector.enabled && connector.error) return h(Mui.Chip, { size: 'small', color: 'warning', label: connector.error, 'data-testid': `ai-connector-status-${connector.id}` });
    return h(Mui.Chip, { size: 'small', label: 'Off', 'data-testid': `ai-connector-status-${connector.id}` });
  };

  const FoldersField = ({ field, value, onChange }) => {
    const folders = Array.isArray(value) ? value : [];
    const add = async () => {
      const picked = await call('ai-connectors:pick-folders');
      onChange([...folders, ...picked.filter((p) => !folders.includes(p))]);
    };
    return h(
      Mui.Box,
      { sx: { mb: 2 } },
      h(Mui.Typography, { variant: 'subtitle2' }, field.label + (field.required ? ' *' : '')),
      field.help ? h(Mui.Typography, { variant: 'body2', color: 'text.secondary', sx: { mb: 1 } }, field.help) : null,
      folders.length === 0 ? h(Mui.Typography, { variant: 'body2', color: 'text.secondary' }, 'No folder yet.') : null,
      ...folders.map((folder) =>
        h(
          Mui.Stack,
          { key: folder, direction: 'row', alignItems: 'center', spacing: 1 },
          h(Mui.Typography, { variant: 'body2', sx: { fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' } }, folder),
          h(Mui.Button, { size: 'small', onClick: () => onChange(folders.filter((f) => f !== folder)) }, 'Remove'),
        ),
      ),
      h(Mui.Button, { size: 'small', variant: 'outlined', sx: { mt: 1 }, onClick: add, 'data-testid': `ai-connector-add-folder-${field.key}` }, 'Add folder'),
    );
  };

  const ConnectorCard = ({ connector, onSaved }) => {
    const [enabled, setEnabled] = useState(connector.enabled);
    const [values, setValues] = useState(() => Object.fromEntries(connector.settings.map((f) => [f.key, f.type === 'secret' ? '' : f.value])));
    const [busy, setBusy] = useState(false);
    const [signingIn, setSigningIn] = useState(false);
    const [code, setCode] = useState(null);
    const [error, setError] = useState(null);
    const set = (key, value) => setValues((old) => ({ ...old, [key]: value }));

    const save = async (nextEnabled = enabled) => {
      setBusy(true);
      setError(null);
      try {
        const view = await call('ai-connectors:save', connector.id, { enabled: nextEnabled, values });
        setValues((old) => Object.fromEntries(Object.entries(old).map(([k, v]) => [k, view.settings.find((f) => f.key === k && f.type === 'secret') ? '' : v])));
        onSaved(view);
      } catch (e) {
        setEnabled(connector.enabled);
        setError(messageOf(e));
      } finally {
        setBusy(false);
      }
    };

    // Opens the user's browser and waits until they have signed in there.
    const signIn = async () => {
      setSigningIn(true);
      setError(null);
      const asking = setInterval(() => call('ai-connectors:sign-in-code', connector.id).then(setCode, () => undefined), 500);
      try {
        // What was typed for the sign-in, such as a client ID, is saved first.
        // A pasted token is not: the sign-in takes its place.
        const typed = Object.fromEntries(Object.entries(values).filter(([key]) => key !== 'token'));
        if (Object.keys(typed).length) onSaved(await call('ai-connectors:save', connector.id, { values: typed }));
        const view = await call('ai-connectors:sign-in', connector.id);
        setEnabled(view.enabled);
        onSaved(view);
      } catch (e) {
        if (!/was cancelled$/.test(messageOf(e))) setError(messageOf(e));
      } finally {
        clearInterval(asking);
        setCode(null);
        setSigningIn(false);
      }
    };

    const signedIn = !!(connector.signIn && connector.signIn.signedIn);
    const signInArea = connector.signIn
      ? h(
        Mui.Stack,
        { direction: 'row', spacing: 1, alignItems: 'center', sx: { mb: 2 } },
        h(
          Mui.Button,
          { variant: signedIn ? 'outlined' : 'contained', disabled: busy || signingIn, onClick: signIn, 'data-testid': `ai-connector-sign-in-${connector.id}` },
          signedIn ? 'Sign in again' : `Sign in with ${connector.name}`,
        ),
        signingIn ? h(Mui.Button, { onClick: () => call('ai-connectors:cancel-sign-in', connector.id) }, 'Cancel') : null,
        h(
          Mui.Typography,
          { variant: 'body2', color: 'text.secondary', 'data-testid': `ai-connector-signed-in-${connector.id}` },
          signingIn ? (code ? h(React.Fragment, null, 'Type this code in your browser: ', h('strong', { style: { fontFamily: 'monospace', fontSize: '1.2em', userSelect: 'all' }, 'data-testid': `ai-connector-code-${connector.id}` }, code)) : 'Finish in your browser, then come back here.') : signedIn ? `Signed in${connector.signIn.account ? ` to ${connector.signIn.account}` : ''}.` : `Opens your browser.${connector.signIn.optional ? ' Not needed to start.' : ''}`,
        ),
      )
      : null;

    // Takes out the saved secrets and the other settings, and switches it off.
    const forget = async () => {
      setBusy(true);
      setError(null);
      try {
        const view = await call('ai-connectors:forget', connector.id);
        setEnabled(view.enabled);
        setValues(Object.fromEntries(view.settings.map((f) => [f.key, f.type === 'secret' ? '' : f.value])));
        onSaved(view);
      } catch (e) {
        setError(messageOf(e));
      } finally {
        setBusy(false);
      }
    };

    return h(
      Mui.Card,
      { variant: 'outlined', sx: { mb: 2 }, 'data-testid': `ai-connector-${connector.id}` },
      h(
        Mui.CardContent,
        null,
        h(
          Mui.Stack,
          { direction: 'row', alignItems: 'center', spacing: 1.5, sx: { mb: 1 } },
          h(Logo, { connector }),
          h(Mui.Typography, { variant: 'h6', sx: { flex: 1 } }, connector.name),
          h(Status, { connector }),
          h(Mui.Switch, {
            checked: enabled,
            disabled: busy,
            inputProps: { 'aria-label': `Switch ${connector.name} on or off`, 'data-testid': `ai-connector-switch-${connector.id}` },
            onChange: (event) => {
              setEnabled(event.target.checked);
              save(event.target.checked);
            },
          }),
        ),
        h(Mui.Typography, { variant: 'body2', color: 'text.secondary', sx: { mb: 2 } }, connector.description),
        signInArea,
        ...connector.settings.map((field) => {
          if (field.type === 'folders') return h(FoldersField, { key: field.key, field, value: values[field.key], onChange: (v) => set(field.key, v) });
          return h(Mui.TextField, {
            key: field.key,
            fullWidth: true,
            size: 'small',
            sx: { mb: 2 },
            label: field.type === 'secret' && field.isSet ? `${field.label} (saved, type to replace it)` : field.label,
            required: field.required && !field.isSet,
            type: field.type === 'secret' ? 'password' : 'text',
            value: values[field.key] || '',
            autoComplete: 'off',
            helperText: field.help || field.link ? h(React.Fragment, null, field.help, field.link ? h(React.Fragment, null, ' ', h(Mui.Link, { href: field.link, target: '_blank', rel: 'noreferrer' }, 'Create one')) : null) : undefined,
            onChange: (event) => set(field.key, event.target.value),
          });
        }),
        error ? h(Mui.Alert, { severity: 'error', sx: { mb: 2 } }, error) : null,
        h(
          Mui.Stack,
          { direction: 'row', spacing: 1, alignItems: 'center' },
          connector.settings.length === 0 ? null : h(Mui.Button, { variant: 'contained', disabled: busy, onClick: () => save(), 'data-testid': `ai-connector-save-${connector.id}` }, busy ? 'Checking...' : 'Save'),
          signedIn || connector.settings.some((f) => f.isSet) ? h(Mui.Button, { color: 'error', disabled: busy || signingIn, onClick: forget, 'data-testid': `ai-connector-remove-${connector.id}` }, signedIn ? 'Sign out' : 'Remove key') : null,
          connector.running ? h(Mui.Typography, { variant: 'body2', color: 'text.secondary' }, `Now press Connect next to ${connector.name} under Settings > AI Settings > MCP Servers.`) : null,
        ),
        connector.upstream
          ? h(Mui.Typography, { variant: 'caption', color: 'text.secondary', sx: { display: 'block', mt: 2 } }, `Built on ${connector.upstream.name} (${connector.upstream.license}).`)
          : null,
      ),
    );
  };

  const ConnectorsPage = () => {
    const [connectors, setConnectors] = useState(null);
    const [error, setError] = useState(null);
    const load = useCallback(() => {
      call('ai-connectors:list').then(setConnectors, (e) => setError(messageOf(e)));
    }, []);
    useEffect(load, [load]);

    return h(
      Mui.Box,
      { sx: { p: 3, maxWidth: 760 }, 'data-testid': 'ai-connectors-page' },
      h(Mui.Stack, { direction: 'row', spacing: 1, alignItems: 'center', sx: { mb: 1 } }, h(ConnectorsIcon, { color: 'primary' }), h(Mui.Typography, { variant: 'h5' }, 'AI connectors')),
      h(
        Mui.Typography,
        { variant: 'body2', color: 'text.secondary', sx: { mb: 3 } },
        'Give the AI assistant tools from your other apps and folders. Switch a connector on and fill in its settings; it then shows in Settings > AI Settings > MCP Servers.',
      ),
      error ? h(Mui.Alert, { severity: 'error', sx: { mb: 2 } }, error) : null,
      connectors === null && !error ? h(Mui.CircularProgress, { size: 24 }) : null,
      connectors && connectors.length === 0
        ? h(Mui.Alert, { severity: 'info' }, 'No connector is installed yet. Install one, such as GitHub, under Settings > Extensions.')
        : null,
      ...(connectors || []).map((c) =>
        h(ConnectorCard, { key: c.id, connector: c, onSaved: (view) => setConnectors((old) => old.map((x) => (x.id === view.id ? view : x))) }),
      ),
    );
  };

  return {
    activate(extensionApi) {
      api = extensionApi;
      api.settings.addPage({
        id: 'ai-connectors',
        label: 'AI connectors',
        description: 'Tools for the AI assistant from your other apps and folders',
        icon: ConnectorsIcon,
        category: 'General',
        Component: ConnectorsPage,
      });
    },
  };
});
