'use strict';
// A pipeline extension adds steps to the pipeline designer through
// plugins.json (see package.json "pipelinePlugins"); Studio's Pipelines
// extension reads that file and the local runner runs the steps. Nothing
// runs in Studio's main process, so activate has nothing to do.
exports.activate = () => ({});
exports.deactivate = () => {};
