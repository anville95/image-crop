type Operation = () => void;
type OperationData = {
  operation: (() => void),
  baseCondition: boolean
}
const cache = new Map<string, OperationData>();

/**
 * A function for execution of operations at native frame rate
 * @param operationId - A string value for uniquely identifying the operation.
 * @param operation - A callable object to be executed as long as baseCondition is fasle.
 * @param baseCondition - A boolean value to define the base condition of recursion.
 * @param preconditioned? - A boolean value to define whether or not the operation runs at least once.
 * @returns void.
*/
function useFrameRateExecuter(operationId: string, operation: Operation, baseCondition: boolean, preconditioned: boolean = true) {
  if (cache.has(operationId)) {
    const { baseCondition: initialBaseCondition, operation: initialOperation } = cache.get(operationId) as OperationData;
    if (baseCondition !== initialBaseCondition || !Object.is(operation, initialOperation)) {
      cache.set(operationId, { operation, baseCondition });
      if (!baseCondition && initialBaseCondition) {
        executeOperationAtFrameRate(operationId);
      }
    }
  } else {
    cache.set(operationId, { operation, baseCondition });
    if (preconditioned) {
      operation();
    }
    executeOperationAtFrameRate(operationId);
  }
}

function executeOperationAtFrameRate(operationId: string) {
  const { operation, baseCondition } = cache.get(operationId) as OperationData;
  if (!baseCondition) {
    operation();
    requestAnimationFrame(() => executeOperationAtFrameRate(operationId));
  }
}

export default useFrameRateExecuter;