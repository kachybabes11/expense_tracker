import { users } from '../dummyData/data.js';

const userResolver = {
    Query: {
        users: (parent, args, context) => {
            return users;
        },
        user: (parent, { userId }, context) => {
            return users.find((user) => user._id === userId);
        }
    }, 
    Mutation : {}
}

export default userResolver;