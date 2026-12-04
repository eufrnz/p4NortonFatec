// Mesmas regras do cadastro original do projeto
export const regexSenha = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
export const regexTelefone = /^(\(?\d{2}\)?\s?)?\d{4,5}-?\d{4}$/;
export const regexEmail = /^\S+@\S+\.\S+$/;

export const MSG_SENHA = '8+ caracteres com maiúscula, minúscula, número e um de @$!%*?&.';

export type Erros<K extends string> = Partial<Record<K, string>>;
