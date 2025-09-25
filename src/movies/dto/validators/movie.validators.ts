import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function IsValidDateFormat(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isValidDateFormat',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (typeof value !== 'string') {
            return false;
          }

          const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          if (!dateRegex.test(value)) {
            return false;
          }

          const year = parseInt(value.substring(0, 4));
          const month = parseInt(value.substring(5, 7));
          const day = parseInt(value.substring(8, 10));

          const date = new Date(year, month - 1, day);
          
          return (
            date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day &&
            !isNaN(date.getTime())
          );
        },
        defaultMessage(args: ValidationArguments) {
          return 'Release date must be in YYYY-MM-DD format and be a valid date';
        },
      },
    });
  };
}

export function IsNonEmptyString(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isNonEmptyString',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          return typeof value === 'string' && value.trim().length > 0;
        },
        defaultMessage(args: ValidationArguments) {
          return 'Field cannot be empty';
        },
      },
    });
  };
}
