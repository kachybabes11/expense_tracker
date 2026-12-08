const userTypeDefs = `#graphql
  type User {
    _id: ID!
    username: String!
    name: String!
    profilePicture: String
    gender: String!
    transactions: [Transaction!]
  }

  type Query {
    authUser: User
    user(userId: ID!): User
  }

  type Mutation {
    signUp(input: SignUpInput!): User
    login(input: LoginInput!): User
    logout: logoutResponse
  }

  input SignUpInput {
    username: String!
    name: String!
    password: String!
    gender: String!
  }

  input LoginInput {
    username: String!
    password: String!
  }

  type logoutResponse {
    message: String!
  }
`;

export default userTypeDefs;