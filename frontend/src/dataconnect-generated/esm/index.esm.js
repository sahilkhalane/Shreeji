import { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } from 'firebase/data-connect';

export const connectorConfig = {
  connector: 'example',
  service: 'frontend',
  location: 'us-central1'
};

export const insertProductionLogRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'InsertProductionLog');
}
insertProductionLogRef.operationName = 'InsertProductionLog';

export function insertProductionLog(dc) {
  return executeMutation(insertProductionLogRef(dc));
}

export const listMachinesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMachines');
}
listMachinesRef.operationName = 'ListMachines';

export function listMachines(dc) {
  return executeQuery(listMachinesRef(dc));
}

export const updateUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateUser');
}
updateUserRef.operationName = 'UpdateUser';

export function updateUser(dc) {
  return executeMutation(updateUserRef(dc));
}

export const getProductionLogsForMachineRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetProductionLogsForMachine');
}
getProductionLogsForMachineRef.operationName = 'GetProductionLogsForMachine';

export function getProductionLogsForMachine(dc) {
  return executeQuery(getProductionLogsForMachineRef(dc));
}

