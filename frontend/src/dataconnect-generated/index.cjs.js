const { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 'frontend',
  location: 'us-central1'
};
exports.connectorConfig = connectorConfig;

const insertProductionLogRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'InsertProductionLog');
}
insertProductionLogRef.operationName = 'InsertProductionLog';
exports.insertProductionLogRef = insertProductionLogRef;

exports.insertProductionLog = function insertProductionLog(dc) {
  return executeMutation(insertProductionLogRef(dc));
};

const listMachinesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMachines');
}
listMachinesRef.operationName = 'ListMachines';
exports.listMachinesRef = listMachinesRef;

exports.listMachines = function listMachines(dc) {
  return executeQuery(listMachinesRef(dc));
};

const updateUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateUser');
}
updateUserRef.operationName = 'UpdateUser';
exports.updateUserRef = updateUserRef;

exports.updateUser = function updateUser(dc) {
  return executeMutation(updateUserRef(dc));
};

const getProductionLogsForMachineRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetProductionLogsForMachine');
}
getProductionLogsForMachineRef.operationName = 'GetProductionLogsForMachine';
exports.getProductionLogsForMachineRef = getProductionLogsForMachineRef;

exports.getProductionLogsForMachine = function getProductionLogsForMachine(dc) {
  return executeQuery(getProductionLogsForMachineRef(dc));
};
