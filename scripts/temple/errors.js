// The direct Temple client only depends on the Taquito error constructor.
export class TezosOperationError extends Error {
  constructor(errors) {
    const detail = errors[errors.length - 1];
    super(detail?.with?.string || detail?.id || 'Temple operation failed');
    this.name='TezosOperationError';
    this.errors=errors;
  }
}
