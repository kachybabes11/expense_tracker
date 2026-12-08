import {gql} from "@apollo/client"

export const CREATE_TRANSACTION = gql`
  mutation CreateTransaction($input: CreateTransactionInput!) {
    createTransaction(input: $input) {  
        _id
        amount
        description
        category
        date
        userId
    }
  }`;