// schema/validation-result.ts

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  path: string;       // مثل "widgets[0].mapping.y"
  message: string;
  code: string;       // مثل "REQUIRED_FIELD"
}

export interface ValidationWarning {
  path: string;
  message: string;
  code: string;
}
