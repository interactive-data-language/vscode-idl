import { CUSTOM_TYPE_DISPLAY_NAMES } from '@idl/types/idl-data-types';

import { IDLTypeHelper } from '../idl-type-helper.class';

describe('static class type normalization', () => {
  it.each(['ENVIRasterMetadata', 'ENVIUI'])(
    'normalizes %s without a user display-name registration',
    (display) => {
      expect(CUSTOM_TYPE_DISPLAY_NAMES).not.toHaveProperty(
        display.toLowerCase(),
      );
      const type = IDLTypeHelper.parseIDLType(
        `Array<${display.toLowerCase()}>`,
      );
      expect(IDLTypeHelper.serializeIDLType(type, true)).toBe(
        `Array<${display}>`,
      );
      expect(IDLTypeHelper.serializeIDLType(type)).toBe(`Array<${display}>`);
    },
  );
});
