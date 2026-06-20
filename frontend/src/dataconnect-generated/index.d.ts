import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface GetProductionLogsForMachineData {
  productionLogs: ({
    id: UUIDString;
    logDate: DateString;
    meterage: number;
    notes?: string | null;
  } & ProductionLog_Key)[];
}

export interface InsertProductionLogData {
  productionLog_insert: ProductionLog_Key;
}

export interface ListMachinesData {
  machines: ({
    id: UUIDString;
    name: string;
    description?: string | null;
  } & Machine_Key)[];
}

export interface Machine_Key {
  id: UUIDString;
  __typename?: 'Machine_Key';
}

export interface ProductionLog_Key {
  id: UUIDString;
  __typename?: 'ProductionLog_Key';
}

export interface Supervisor_Key {
  id: UUIDString;
  __typename?: 'Supervisor_Key';
}

export interface UpdateUserData {
  user_update?: User_Key | null;
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface InsertProductionLogRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<InsertProductionLogData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<InsertProductionLogData, undefined>;
  operationName: string;
}
export const insertProductionLogRef: InsertProductionLogRef;

export function insertProductionLog(): MutationPromise<InsertProductionLogData, undefined>;
export function insertProductionLog(dc: DataConnect): MutationPromise<InsertProductionLogData, undefined>;

interface ListMachinesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMachinesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMachinesData, undefined>;
  operationName: string;
}
export const listMachinesRef: ListMachinesRef;

export function listMachines(): QueryPromise<ListMachinesData, undefined>;
export function listMachines(dc: DataConnect): QueryPromise<ListMachinesData, undefined>;

interface UpdateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<UpdateUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<UpdateUserData, undefined>;
  operationName: string;
}
export const updateUserRef: UpdateUserRef;

export function updateUser(): MutationPromise<UpdateUserData, undefined>;
export function updateUser(dc: DataConnect): MutationPromise<UpdateUserData, undefined>;

interface GetProductionLogsForMachineRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetProductionLogsForMachineData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetProductionLogsForMachineData, undefined>;
  operationName: string;
}
export const getProductionLogsForMachineRef: GetProductionLogsForMachineRef;

export function getProductionLogsForMachine(): QueryPromise<GetProductionLogsForMachineData, undefined>;
export function getProductionLogsForMachine(dc: DataConnect): QueryPromise<GetProductionLogsForMachineData, undefined>;

